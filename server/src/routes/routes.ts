import * as express from 'express';
import {Express, Request, Response} from 'express';
import * as path from "path";
import {RoomHandler} from '../sockets/rooms/RoomHandler';
import {RoomData} from '../interfaces/requestTypes/RoomData';
import {Room} from '../sockets/rooms/Room';
import {Client} from '../sockets/clients/Client';

const routes = {
    home: "/",
    api : "/api/",
    room: "/room/"
};

const api = express.Router();

export const loadRoutes = (app: Express): void =>
{
    /**
     * Provides the client application on request.
     */
    app.get(routes.home, express.static(path.resolve(__dirname, '..', 'client')));

    // Mounting following routes on api
    app.use(routes.api, api);

    /**
     * @api {post} Creates a room and generates an id for provided room name.
     * @apiName CreateRoom
     * @apiGroup Room
     *
     * @apiParam {String} room Name of the room to create.
     * @apiError RoomNotProvided Missing room name in request
     */
    api.post(routes.room, async (req: Request, res: Response) =>
    {
        const room: RoomData = req.body?.room ?? {};
        if (!room?.name) return res.status(400).json({error: 'Invalid Parameters.'});

        room.owner = new Client(req.session.id);
        const createdRoom: Room = RoomHandler.createRoom(room);

        res.status(201).json({
            room:
                {
                    id  : createdRoom.id,
                    name: createdRoom.name
                }
        });
    });
};
