import cookieParser from 'cookie-parser';
import cors, { type CorsOptions } from 'cors';
import express, { type Application } from 'express';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFound';
import { apiRouter } from './routes';
import { ApiError } from './utils/apiError';

export function createApp(): Application {
  const app = express();

  const corsOptions: CorsOptions = {
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, server-to-server, Postman)
      if (!origin) {
        callback(null, true);
        return;
      }

      if (env.clientOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new ApiError(403, `Origin not allowed by CORS: ${origin}`, 'CORS_FORBIDDEN'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };

  app.use(cors(corsOptions));
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
