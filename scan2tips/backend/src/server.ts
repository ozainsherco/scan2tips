import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db';
import authRoutes from './routes/auth';
import companyRoutes from './routes/companies';
import workerRoutes from './routes/workers';
import tipRoutes from './routes/tips';
import adminRoutes from './routes/admin';
import stripeRoutes from './routes/stripe';
import simulatorRoutes from './routes/simulator';

dotenv.config();
const app = express();
app.use(cors());

// Raw body for Stripe webhook
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/tips', tipRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/simulator', simulatorRoutes);

app.get('/api/health', (_, res) => res.json({
  ok: true,
  time: new Date().toISOString(),
  stripe: process.env.STRIPE_ENABLED === 'true',
  simulator: true,
}));

const PORT = process.env.PORT || 4000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}).catch(console.error);
