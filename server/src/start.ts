import * as CFG from './config.json';
import {app} from './app';

app.listen(() =>
{
    console.info(`TogetherEnns Server has been started and is running on port ${CFG.SERVER.PORT}.`);
})
