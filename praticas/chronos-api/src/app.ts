import express from 'express';
import cors from 'cors';
import { requireApiKey } from './lib/auth';
import { settingsRouter } from './routes/settings.routes';
import { tasksRouter } from './routes/tasks.routes';

export const app = express();

app.use(cors());
app.use(express.json());

// Health check público (sem autenticação)
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// Middleware de autenticação — protege todas as rotas abaixo
app.use(requireApiKey);

// Rotas protegidas
app.use('/settings', settingsRouter);
app.use('/tasks', tasksRouter);
