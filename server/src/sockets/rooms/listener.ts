import {Socket} from 'socket.io';
import {Room} from './Room';
import {EVENTS} from '../events';
import {NextFunction} from 'express';
import {Client} from '../clients/Client';

export const middleware = (socket: Socket, next: NextFunction): void =>
{
    // Check if client already has set up a name for current session
    if (!socket.request['session'].nickname)
    {
        socket.broadcast.to(socket.id).emit(EVENTS.ROOM.CLIENT_JOINED_ROOM);
        return;
    }
    next();
};

export const listener = (socket: Socket, room: Room): void =>
{
    const sessionId: string = socket.request['session'].id;
    const sessionName: string = socket.request['session'].name;
    const client: Client = new Client(sessionId).setName(sessionName).setSocket(socket.id);

    if (!room.getClientBy(client.socket))
    {
        room.clients.push(client);
    }

    socket.broadcast

    // JoinMessage
    // Memberlist

    // EventListener
};
