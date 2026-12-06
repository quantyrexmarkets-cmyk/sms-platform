import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../config/db.js';
import { authenticateToken } from '../config/authMiddleware.js';

const router = express.Router();

// 1. REGISTER
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }

    const db = await getDb();
    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (email, password, balance) VALUES (?, ?, ?)',
      [email, hashedPassword, 5.00] // Giving $5.00 free bonus for testing!
    );

    res.status(201).json({
      success: true,
      message: 'User registered! Added $5.00 free balance for testing.',
      userId: result.lastID
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = await getDb();
    
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ success: false, error: 'Invalid email or password' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ success: false, error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, balance: user.balance }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. GET PROFILE & WALLET BALANCE (Protected)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, email, balance, created_at FROM users WHERE id = ?', [req.user.id]);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. TOP-UP WALLET (For testing manual deposits)
router.post('/deposit', authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' });
    }

    const db = await getDb();
    await db.run('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, req.user.id]);
    await db.run('INSERT INTO transactions (user_id, amount, type, description) VALUES (?, ?, ?, ?)',
      [req.user.id, amount, 'DEPOSIT', `Wallet deposit: +$${amount}`]
    );

    const updatedUser = await db.get('SELECT id, email, balance FROM users WHERE id = ?', [req.user.id]);
    res.json({ success: true, message: 'Deposit successful', balance: updatedUser.balance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
