import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Database, Worker & Routes
import { getDb } from './config/db.js';
import orderWorker from './services/orderWorker.js';
import authRoutes from './routes/authRoutes.js';
import numberRoutes from './routes/numberRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/numbers', numberRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    message: 'SMS Verification Backend with Auto-Refund Worker running!'
  });
});

// Start Server
app.listen(PORT, async () => {
  await getDb();
  orderWorker.start(); // Start background auto-refund daemon
  console.log(`========================================`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`========================================`);
});
