import * as express from 'express';
import {Express, NextFunction, RequestHandler} from 'express';
import * as session from 'express-session';
import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import {Http2Server} from 'http2';
import {Server, Socket} from 'socket.io';
import * as CFG from './config.json';
import {loadRoutes} from './routes/routes';

export const app: Express = express();
app.use(express.json());

let key: Buffer | string, cert: Buffer | string, ca: Buffer | string;
let certificate: https.ServerOptions;
const certFolder: string = process.argv.includes('--prod') ? 'togetherenns.de' : 'beta.togetherenns.de';

try
{
    if (process.argv.includes('--prod') || process.argv.includes('--beta'))
    {
        key = fs.readFileSync(`/etc/letsencrypt/live/${certFolder}/privkey.pem`, 'utf-8');
        cert = fs.readFileSync(`/etc/letsencrypt/live/${certFolder}/cert.pem`, 'utf-8');
        ca = fs.readFileSync(`/etc/letsencrypt/live/${certFolder}/chain.pem`, 'utf-8');
        certificate = {key, cert, ca};
    }
    else
    {
        key = fs.readFileSync(path.resolve('cert', 'key.pem'));
        cert = fs.readFileSync(path.resolve('cert', 'cert.pem'));
        certificate = {key, cert};
    }
}
catch (e)
{
    console.error(`An error occurred while reading certificates: ${e}`);
    process.exit(1);
}

/*              Application Init                */
export const httpsServer: Http2Server = https.createServer(certificate, app);
export const io: Server = require("socket.io")(httpsServer);

/*              Session Init                */
export const sessionMiddleware: RequestHandler = session({
    name             : CFG.SESSION.NAME,
    secret           : CFG.SESSION.SECRET,
    saveUninitialized: CFG.SESSION.SAVE_UNINITIALIZED,
    cookie           : {
        secure: CFG.SESSION.SECURED_COOKIE,
        maxAge: CFG.SESSION.MAG_AGE,
    },
    resave           : CFG.SESSION.RESAVE,
    rolling          : CFG.SESSION.ROLLING
});
app.use(sessionMiddleware);
export const sessionWrapper = (middleware: RequestHandler): any => (socket: Socket, next: NextFunction) => middleware(socket.request as any, {} as any, next);

/*              Load Routes             */
try
{
    loadRoutes(app);
}
catch (e)
{
    console.error(`An error occurred while mounting routes: ${e}`);
    process.exit(1);
}
