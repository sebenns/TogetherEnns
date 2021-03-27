import * as CFG from './config.json';
import {httpsServer} from './app';

httpsServer.listen(CFG.SERVER.PORT, () =>
{
    console.info(`TogetherEnns Server has been started and is running on port ${CFG.SERVER.PORT}.`);
})
