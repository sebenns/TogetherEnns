import * as express from 'express';
import {Express, RequestHandler} from 'express';
import * as express_session from 'express-session';
import * as io_session from 'express-socket.io-session';
import {SocketIoSharedSessionMiddleware} from 'express-socket.io-session';
import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import {Http2Server} from 'http2';
import {Server} from 'socket.io';
import * as CFG from './config.json';
import {loadRoutes} from './routes/routes';

export const app: Express = express();
app.use(express.json());

let key: Buffer;
let cert: Buffer;

try
{
    key = fs.readFileSync(path.resolve('cert', 'privatekey.key'));
    cert = fs.readFileSync(path.resolve('cert', 'certificate.crt'));
}
catch (e)
{
    console.error(`An error occurred while reading certificates: ${e}`);
    process.exit(1);
}

/*              Application Init                */
const httpsServer: Http2Server = https.createServer({key, cert}, app).listen(CFG.SERVER.PORT,
    () => console.info(`TogetherEnns Server has been started and is running on port ${CFG.SERVER.PORT}.`));
export const io: Server = require("socket.io")(httpsServer);

/*              Session Init                */
export const session: RequestHandler = express_session({
    name             : CFG.SESSION.NAME,
    secret           : CFG.SESSION.SECRET,
    saveUninitialized: CFG.SESSION.SAVE_UNINITIALIZED,
    cookie           : {
        secure: CFG.SESSION.SECURED_COOKIE
    },
    resave           : CFG.SESSION.RESAVE,
    rolling          : CFG.SESSION.ROLLING
});
app.use(session);

const ioSession: SocketIoSharedSessionMiddleware = io_session(session, {autoSave: true});
io.use(ioSession);

try
{
    loadRoutes(app);
}
catch (e)
{
    console.error(`An error occurred while mounting routes: ${e}`);
    process.exit(1);
}
