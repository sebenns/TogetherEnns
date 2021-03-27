import * as express from 'express';
import {Express, Request, Response} from 'express';
import * as path from "path";
import {RoomCreateData, RoomHandler} from '../sockets/rooms/RoomHandler';
import {Room} from '../sockets/rooms/Room';
import {Client} from '../sockets/clients/Client';
import {SpecialChar, Util} from '../utils/Utils';

const appPath: string = path.resolve(__dirname, '..', '..', '..', 'client', 'dist', 'tg-app');

const routes = {
    api : "/api/",
    room: {
        default: "/room/",
        create : "/create/"
    },
    user: {
        default : "/user/",
        nickname: "/nickname/"
    },
    app : {
        static: "*.*",
        all   : "*",
    }
};

const api = express.Router();
const user = express.Router();
const room = express.Router();

export const loadRoutes = (app: Express): void =>
{
    // Mounting following routes on api
    app.use(routes.api, api);
    api.use(routes.room.default, room);
    api.use(routes.user.default, user);

    /**
     * @api {post} Creates a room and generates an id for provided room name.
     * @apiName CreateRoom
     * @apiGroup Room
     *
     * @apiParam {RoomCreateData} room Containing attribute owner.name or id for owner name or room id.
     */
    room.post(routes.room.create, (req: Request, res: Response) =>
    {
        const room: RoomCreateData = req.body?.room ?? {};
        const owner = new Client(req.session.id);

        if (room.owner?.name) owner.setName(room.owner.name);
        else owner.setUName();

        room.owner = owner;
        req.session["nickname"] = room.owner.name;
        const createdRoom: Room = RoomHandler.createRoom(room);

        res.status(201).json({
            room:
                {
                    id: createdRoom.id,
                }
        });
    });

    /**
     * @api {post} Adds a nickname to current session.
     * @apiName Nickname
     * @apiGroup User
     *
     * @apiParam {String} nickname Nickname of the user to set.
     * @apiError NicknameNotProvided Missing nickname in request.
     */
    user.post(routes.user.nickname, (req: Request, res: Response) =>
    {
        const nickname: string = req.body?.nickname ?? '';
        if (!nickname) return res.status(400).json({error: 'Invalid Parameters.'});

        req.session["nickname"] = Util.replaceSpecialChars(nickname, SpecialChar.HTML);

        res.status(200).json({nickname})
    });

    // Serve application files of angular app after checking all other routes for match
    app.get(routes.app.static, (req: Request, res: Response) => res.status(200).sendFile(appPath, {maxAge: '1y'}));
    app.get(routes.app.all, express.static(appPath));
};
