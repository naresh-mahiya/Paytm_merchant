import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDB } from './config/database';
import { connectRedis } from './config/redis';
import { errorHandler } from './middleware/errorHandler';
import logger from './utils/logger';

import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import transactionRoutes from './routes/transactions';
import chatRoutes from './routes/chat';
import voiceRoutes from './routes/voice';
import invoiceRoutes from './routes/invoice';
import khataRoutes from './routes/khata';
import inventoryRoutes from './routes/inventory';
import forecastRoutes from './routes/forecast';
import healthScoreRoutes from './routes/healthScore';
import loanRoutes from './routes/loan';
import reportRoutes from './routes/reports';
import notificationRoutes from './routes/notifications';
import merchantRoutes from './routes/merchant';
import paytmRoutes from './routes/paytm';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', process.env.FRONTEND_URL || ''],
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/uploads', express.static('uploads'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Paytm Merchant Copilot API', timestamp: new Date() });
});

app.use('/api/auth', authRoutes);
app.use('/api/merchant', merchantRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/invoice', invoiceRoutes);
app.use('/api/khata', khataRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/forecast', forecastRoutes);
app.use('/api/health-score', healthScoreRoutes);
app.use('/api/loan', loanRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/paytm', paytmRoutes);

app.use(errorHandler);

async function start() {
  await connectDB();
  await connectRedis();
  app.listen(PORT, () => {
    logger.info(`🚀 Server running on http://localhost:${PORT}`);
  });
}

start().catch(logger.error);

export default app;
