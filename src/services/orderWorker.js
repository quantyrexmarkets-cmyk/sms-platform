import { getDb } from '../config/db.js';
import smsProvider from './smsProvider.js';

class OrderWorker {
  constructor() {
    this.interval = null;
    this.isProcessing = false;
  }

  start() {
    console.log('⏱️  Background Auto-Refund Worker started (checking every 30s)...');
    // Run every 30 seconds
    this.interval = setInterval(() => this.processExpiredOrders(), 30000);
  }

  async processExpiredOrders() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      const db = await getDb();
      const now = new Date().toISOString();

      // Find all PENDING orders that passed their expiration timestamp
      const expiredOrders = await db.all(
        `SELECT * FROM orders WHERE status = 'PENDING' AND expires_at <= ?`,
        [now]
      );

      for (const order of expiredOrders) {
        console.log(`[Auto-Refund Worker] Order #${order.id} (${order.service}) expired. Refunding user #${order.user_id}...`);

        // 1. Notify upstream provider to cancel
        await smsProvider.cancelOrder(order.provider_name, order.provider_order_id);

        // 2. Mark order as EXPIRED
        await db.run(`UPDATE orders SET status = 'EXPIRED' WHERE id = ?`, [order.id]);

        // 3. Refund user wallet
        await db.run(`UPDATE users SET balance = balance + ? WHERE id = ?`, [order.cost, order.user_id]);

        // 4. Log refund transaction
        await db.run(
          `INSERT INTO transactions (user_id, amount, type, description) VALUES (?, ?, ?, ?)`,
          [order.user_id, order.cost, 'REFUND', `Auto-refund for expired ${order.service.toUpperCase()} order #${order.id}`]
        );

        console.log(`[Auto-Refund Worker] Refunded +$${order.cost.toFixed(2)} to User #${order.user_id} for Order #${order.id}`);
      }
    } catch (err) {
      console.error('[Auto-Refund Worker] Error processing refunds:', err.message);
    } finally {
      this.isProcessing = false;
    }
  }

  stop() {
    if (this.interval) clearInterval(this.interval);
  }
}

export default new OrderWorker();
