import express from 'express';
import smsProvider from '../services/smsProvider.js';
import { getDb } from '../config/db.js';
import { authenticateToken } from '../config/authMiddleware.js';

const router = express.Router();

// Public: View Prices
router.get('/prices', async (req, res) => {
  const country = req.query.country || 'usa';
  const result = await smsProvider.getPrices(country);
  res.json(result);
});

// Protected: Buy Number
router.post('/buy', authenticateToken, async (req, res) => {
  const { service, country } = req.body;
  const userId = req.user.id;

  if (!service) {
    return res.status(400).json({ success: false, error: 'Service is required' });
  }

  const db = await getDb();

  try {
    // 1. Get User and verify balance
    const user = await db.get('SELECT balance FROM users WHERE id = ?', [userId]);
    const serviceCost = 0.50; // Set price (or pull dynamically from provider)

    if (!user || user.balance < serviceCost) {
      return res.status(400).json({
        success: false,
        error: `Insufficient balance. Required: $${serviceCost.toFixed(2)}, Balance: $${user ? user.balance.toFixed(2) : 0}`
      });
    }

    // 2. Order from SMS Provider
    const providerResult = await smsProvider.orderNumber(service, country || 'usa');
    if (!providerResult.success) {
      return res.status(500).json({ success: false, error: 'SMS Provider out of stock or failed.' });
    }

    // 3. Deduct balance from user
    await db.run('UPDATE users SET balance = balance - ? WHERE id = ?', [serviceCost, userId]);

    // 4. Log Transaction
    await db.run(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES (?, ?, ?, ?)',
      [userId, -serviceCost, 'PURCHASE', `Bought ${service.toUpperCase()} number (${providerResult.phoneNumber})`]
    );

    // 5. Save Order in Database
    const orderInsert = await db.run(`
      INSERT INTO orders (user_id, provider_order_id, service, country, phone_number, cost, status, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      providerResult.orderId,
      service,
      country || 'usa',
      providerResult.phoneNumber,
      serviceCost,
      'PENDING',
      providerResult.expiresAt.toISOString()
    ]);

    res.json({
      success: true,
      order: {
        id: orderInsert.lastID,
        providerOrderId: providerResult.orderId,
        phoneNumber: providerResult.phoneNumber,
        service,
        country: country || 'usa',
        cost: serviceCost,
        status: 'PENDING',
        expiresAt: providerResult.expiresAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Protected: Get user's active/past orders
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const orders = await db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 20', [req.user.id]);
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Protected: Check Status / OTP of an order
router.get('/status/:orderId', authenticateToken, async (req, res) => {
  const { orderId } = req.params;
  const db = await getDb();

  try {
    const order = await db.get('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, req.user.id]);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Check with provider
    const check = await smsProvider.checkOrderStatus(order.provider_order_id);

    if (check.status === 'RECEIVED' && order.status !== 'RECEIVED') {
      // Update order in DB with received SMS code
      await db.run('UPDATE orders SET status = ?, sms_code = ? WHERE id = ?', ['RECEIVED', check.smsCode, order.id]);
      order.status = 'RECEIVED';
      order.sms_code = check.smsCode;
    }

    res.json({ success: true, order, providerStatus: check });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
// Protected: Manually Cancel & Refund Active Order
router.post('/cancel/:orderId', authenticateToken, async (req, res) => {
  const { orderId } = req.params;
  const db = await getDb();

  try {
    const order = await db.get('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, req.user.id]);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.status !== 'PENDING') {
      return res.status(400).json({ success: false, error: `Cannot cancel order with status: ${order.status}` });
    }

    // 1. Cancel with upstream provider
    await smsProvider.cancelOrder(order.provider_name, order.provider_order_id);

    // 2. Mark order as CANCELLED
    await db.run('UPDATE orders SET status = ? WHERE id = ?', ['CANCELLED', order.id]);

    // 3. Refund user wallet balance
    await db.run('UPDATE users SET balance = balance + ? WHERE id = ?', [order.cost, req.user.id]);

    // 4. Record refund transaction
    await db.run(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES (?, ?, ?, ?)',
      [req.user.id, order.cost, 'REFUND', `User cancelled ${order.service.toUpperCase()} order #${order.id}`]
    );

    const updatedUser = await db.get('SELECT balance FROM users WHERE id = ?', [req.user.id]);

    res.json({
      success: true,
      message: `Order #${order.id} cancelled. $${order.cost.toFixed(2)} refunded to your wallet.`,
      newBalance: updatedUser.balance
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
export default router;
