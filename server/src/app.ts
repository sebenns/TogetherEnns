import * as express from 'express';
import { Express, NextFunction, RequestHandler } from 'express';
import * as session from 'express-session';
import { Server, Socket } from 'socket.io';
import { loadRoutes } from './routes/routes';
import * as http from 'node:http';

export const app: Express = express();
app.use(express.json());

/*              Application Init                */
export const httpServer: http.Server = http.createServer(app);
export const io: Server = require('socket.io')(httpServer);

if (!process.env.COOKIE_SECRET) {
  console.warn("Cookie Secret not set!");
}

/*              Session Init                */
export const sessionMiddleware: RequestHandler = session({
  name: 'CreativeCookie',
  secret: process.env.COOKIE_SECRET ?? 's3cr3t',
  saveUninitialized: true,
  cookie: {
    maxAge: 86400000,
  },
  resave: true,
  rolling: true,
});
app.use(sessionMiddleware);
export const sessionWrapper =
  (middleware: RequestHandler): any =>
  (socket: Socket, next: NextFunction) =>
    middleware(socket.request as any, {} as any, next);

/*              Load Routes             */
try {
  loadRoutes(app);
} catch (e) {
  console.error(`An error occurred while mounting routes: ${e}`);
  process.exit(1);
}
