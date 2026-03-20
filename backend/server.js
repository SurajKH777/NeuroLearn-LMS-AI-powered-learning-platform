import express from 'express';
import cors from 'cors';
import summarizeRoutes from './routes/summarize.js';
import authRoutes from './routes/auth.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { FRONTEND_ORIGIN, PORT } from './config/env.js';

const app = express();

app.use(cors({ origin: FRONTEND_ORIGIN === '*' ? true : FRONTEND_ORIGIN }));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'neurolearn-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api', summarizeRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[backend] server running on port ${PORT}`);
});
