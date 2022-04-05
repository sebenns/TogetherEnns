import * as express from 'express';
import {Express, Request, Response} from 'express';
import * as path from "path";
import {RoomCreateData, RoomHandler} from '../sockets/rooms/RoomHandler';
import {Client} from '../sockets/clients/Client';
import {SpecialChar, Utils} from '../utils/Utils';
import {botMiddleware} from './bot.middleware';

const appPath: string = path.resolve(__dirname, '..', '..', '..', 'client', 'dist', 'tg-app');

const routes = {
    api : "/api/",
    room: {
        default: "/room/",
        create : "/create/"
    },
    app : {
        static: "*",
        all   : "/",
    }
};

const api = express.Router();
const room = express.Router();

export const loadRoutes = (app: Express): void =>
{
    // Mounting Middlewares on top
    app.use(botMiddleware);

    // Mounting following routes on api
    app.use(routes.api, api);
    api.use(routes.room.default, room);

    /**
     * @api {post} Accepts a room object with id, owner data and creates it - if it doesn't already exist.
     * @apiName CreateRoom
     * @apiGroup Room
     *
     * @apiParam {RoomCreateData} room object containing owner and id of the room to create.
     * @apiError RoomDataNotProvided Missing necessary information in room object.
     */
    room.post(routes.room.create, (req: Request, res: Response) =>
    {
        const room: RoomCreateData = req.body.room ?? {};
        if (!room.owner?.name || !room.id || Utils.checkSpecialChars(room.id, SpecialChar.all))
            return res.status(400).json({error: 'Invalid Parameters.'});

        room.id = room.id.toLowerCase();
        room.owner = new Client(req.session.id).setName(room.owner.name);
        if (!RoomHandler.roomIdAlreadyExists(room.id)) room.id = RoomHandler.createRoom(room).id;

        req.session["client"] = {name: room.owner.name};
        res.status(201).json({id: room.id});
    });

    // Serve application files of angular app after checking all other routes for match
    app.use(routes.app.all, express.static(appPath));
    app.get(routes.app.static, (req: Request, res: Response) => res.status(200).sendFile(`${appPath}/index.html`, {maxAge: '1y'}));
};
