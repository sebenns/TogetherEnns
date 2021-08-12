import * as CFG from './config.json';
import {httpsServer} from './app';

const port: number = process.argv.includes('--prod') ? CFG.SERVER.PROD_PORT : CFG.SERVER.BETA_PORT;

httpsServer.listen(port, () =>
{
    console.info(`TogetherEnns Server has been started and is running on port ${port}.`);
})
