import {NextFunction, Request, Response} from 'express';
import * as CFG from '../config.json';
import {Renderer} from '../utils/renderer/Renderer';

/**
 * Requests will be filtered here by user-agents. If a user-agent is in the list of allowed bots,
 * the request will be redirected to a handler which will then handle the response instead of a fall-through.
 * @param {e.Request} req Incoming request - by a bot or a user
 * @param {e.Response} res Response object to react to the request
 * @param {e.NextFunction} next Next method to allow fall-through.
 */
export const botMiddleware = (req: Request, res: Response, next: NextFunction): Promise<Response> | void =>
{
    const botList: string[] = CFG.BOTS.ALLOWED as string[];
    const currAgent: string = req.get('User-Agent')?.toLowerCase();
    const isAgentBot: string = botList.find((botAgent: string) => currAgent?.search(botAgent) !== -1);

    if (currAgent && isAgentBot) return handleBotRequest(req, res);
    return next();
};

/**
 * Handles requests that have been recognized as a bot-request.
 * @param {e.Request} req Incoming request
 * @param {e.Response} res Response object
 */
async function handleBotRequest(req: Request, res: Response): Promise<Response>
{
    const paths: string[] = req.path.split('/').filter((p: string) => p !== '');
    const basePath: string = paths.shift();

    switch (basePath)
    {
        case 'room':
        {
            const roomName: string = paths.shift();
            if (!roomName) return res.status(400).send('');
            const roomFile: string = Renderer.generateRoomFile(req.hostname, roomName);

            res.set('Cache-control', 'public, max-age=600');
            return res.status(200).send(roomFile);
        }
        default:
        {
            const filePath: string = await Renderer.generateIndexFile();
            res.status(200).sendFile(filePath, {maxAge: '7d'});
        }
    }
}
