import {Room} from './Room';
import {EVENTS} from '../events';
import {Socket} from 'socket.io';
import {Client, ClientData} from '../clients/Client';
import {RoomHandler} from './RoomHandler';
import {Listener} from '../EventInitializer';

interface RoomEvent
{
    clientList?: ClientData[],
    owner?: ClientData,
    client?: ClientData,
}

export class RoomListener implements Listener
{
    public readonly room: Room;

    constructor(room: Room)
    {
        this.room = room;
    }

    /**
     * Handles a connection of a socket to the namespace
     * @param {Socket} socket Socket, which has connected to this room
     */
    public connect(socket: Socket): void
    {
        const client = new Client(socket.request['session'].id).setSocket(socket);
        client.setName(socket.request['session'].client?.name);
        this.handleJoin(client);
    }

    /**
     * Sets up listener after a socket connection has been initialized
     * @param {Socket} socket Socket, which has connected to this room
     */
    public listen(socket: Socket): void
    {
        const client = new Client(socket.request['session'].id).setSocket(socket);
        client.setName(socket.request['session'].client?.name);

        socket.on(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, () => this.handleRequestOwner(client));
        socket.on(EVENTS.ROOM.CLIENT_GRANTS_OWNER, (client: Client) => this.handleGrantOwner(client));
        socket.on('disconnect', () => this.handleLeave(client));
    }

    /**
     * EventHandler for JoinEvents
     * @param {Client} client Client who invoked this event
     * @emits CLIENT_JOINED_ROOM Emits to all clients
     * @payload {clientList, owner} A List of all clients, the owner and the current client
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

        if (this.room.owner.id === client.id)
        {
            this.room.owner.setSocket(client.socket);
            this.room.owner.setName(client.name);
        }

        const payload: RoomEvent = {
            clientList: this.room.getClientList(),
            owner     : this.room.owner.getClientData(),
        }
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_JOINED_ROOM, payload);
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
        if (this.room.clients.length === 0) RoomHandler.deleteRoom(this.room);

        const payload: RoomEvent = {
            clientList: this.room.getClientList(),
            owner     : this.room.owner.getClientData(),
        }
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_LEFT_ROOM, payload);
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

        const payload: RoomEvent = {client: requestingClient.getClientData()};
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

        const payload: RoomEvent = {clientList: this.room.getClientList(), owner: this.room.owner.getClientData()}
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, payload);
    }
}
