import {Room} from './Room';
import {EVENTS} from '../events';
import {Socket} from 'socket.io';
import {Client} from '../clients/Client';
import {NextFunction} from 'express';

interface RoomEvent
{
    clientList?: Client[],
    owner?: Client,
    client?: Client,
}

export class RoomListener
{

    private readonly room: Room;

    constructor(room: Room)
    {
        this.room = room;
    }

    /**
     * Middleware which will resolve before a proper socket connection will be available
     * @param {Socket} socket Socket, which starts an initial request
     * @param {NextFunction} next Callback for continuation
     */
    public middleware(socket: Socket, next: NextFunction): void
    {
        // Check if client already has set up a name for current session
        if (!socket.request['session'].nickname)
        {
            socket.broadcast.to(socket.id).emit(EVENTS.ROOM.CLIENT_JOINED_ROOM);
            return;
        }
        next();
    }

    /**
     * Sets up listener after a socket connection has been initialized
     * @param {Socket} socket Socket, which has connected to this room
     */
    public listen(socket: Socket): void
    {
        const sessionId: string = socket.request['session'].id;
        const sessionName: string = socket.request['session'].name;
        const client: Client = new Client(sessionId).setName(sessionName).setSocket(socket);

        this.room.namespace.on('connect', () => this.handleJoin(client))
        socket.on(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, () => this.handleRequestOwner(client));
        socket.on(EVENTS.ROOM.CLIENT_GRANTS_OWNER, this.handleGrantOwner);
        socket.on('disconnect', () => this.handleLeave(client));
    }

    /**
     * EventHandler for JoinEvents
     * @param {Client} client Client who invoked this event
     * @emits CLIENT_JOINED_ROOM Emits to all clients
     * @payload {clientList, owner} A List of all clients and the owner
     */
    private handleJoin(client: Client): void
    {
        const clientInRoom: Client = this.room.getClientBy(null, client.id);

        if (!clientInRoom)
        {
            this.room.clients.push(client);
        }
        else
        {
            clientInRoom.setSocket(client.socket);
        }

        const payload: RoomEvent = {clientList: this.room.getClientList(), owner: this.room.owner}
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, payload);
    }

    /**
     * EventHandler for LeaveEvents
     * @param {Client} client Client who invoked this event
     * @emits CLIENT_LEFT_ROOM Emits to all clients
     * @payload {clientList, owner} A List of all clients and the owner
     */
    private handleLeave(client: Client): void
    {
        this.room.clients.splice(this.room.clients.findIndex((c) =>
            c.id === client.id || c.socket === client.socket), 1);

        const payload: RoomEvent = {clientList: this.room.getClientList(), owner: this.room.owner}
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, payload);
    }

    /**
     * EventHandler for RequestOwnerEvents
     * @param {Client} requestingClient Client who is requesting owner status
     * @emits CLIENT_REQUESTS_OWNER Sending a request to the owner
     * @payload {client} Client who requests host
     */
    private handleRequestOwner(requestingClient: Client): void
    {
        if (!this.room.getClientBy(null, this.room.owner.id))
        {
            this.handleGrantOwner(requestingClient);
            return;
        }

        const payload: RoomEvent = {client: requestingClient};
        this.room.namespace.to(this.room.owner.socket.id).emit(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, payload);
    }

    /**
     * EventHandler for GrantOwnerEvents
     * @param {Client} newOwner Client who will be the new owner
     * @emits CLIENT_GRANTS_OWNER Emits to all clients
     * @payload {clientList, owner} A list of all clients and the owner
     */
    private handleGrantOwner(newOwner: Client): void
    {
        if (!this.room.getClientBy(newOwner.socket.id)) return;
        this.room.changeOwner(newOwner);

        const payload: RoomEvent = {clientList: this.room.getClientList(), owner: this.room.owner}
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, payload);
    }
}
