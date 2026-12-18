import dotenv from 'dotenv';
import app from './app';
import { pool, testConnection } from './config/database';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

const startServer = async (): Promise<void> => {
  try {
    await testConnection();
    console.log('Connected to PostgreSQL database successfully.');

    const server = app.listen(PORT, () => {
      console.log(`HelpDesk Pro API server running at http://localhost:${PORT}`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      console.log(`${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start HelpDesk Pro server:', error);
    process.exit(1);
  }
};

void startServer();
