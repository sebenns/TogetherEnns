import {Room} from './Room';
import {EVENTS} from '../events';
import {Socket} from 'socket.io';
import {Client, ClientData} from '../clients/Client';
import {RoomHandler} from './RoomHandler';
import {Listener} from '../EventInitializer';
import {Permission} from '../settings/Setting';

export interface RoomEvent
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
     * Sets up listener after a socket connection has been initialized
     * @param {Socket} socket Socket, which has connected to this room
     */
    public listen(socket: Socket): void
    {
        const client = new Client(socket.request['session'].id).setSocket(socket);
        client.setName(socket.request['session'].client?.name ?? '');

        this.handleJoin(client);
        socket.on(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, () => this.handleRequestOwner(client));

        socket.on(EVENTS.ROOM.CLIENT_GRANTS_OWNER, (clientData: ClientData) =>
            this.handleGrantOwner(this.room.getClientBy(clientData.socketId, null), client));
        socket.on(EVENTS.ROOM.CLIENT_REFUSES_REQUEST, (clientData: ClientData) =>
            this.handleRefuseOwner(this.room.getClientBy(clientData.socketId, null)));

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

        // !!race: First add the new user and then disconnect the old connected client to avoid closing rooms.
        this.room.clients.push(client);
        if (clientInRoom) clientInRoom.socket.disconnect();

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
        this.room.clients.splice(this.room.clients.findIndex((c) => c.socket === client.socket), 1);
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

        if (this.room.checkSetting(Permission.BlockRequestOwner))
        {
            this.handleRefuseOwner(requestingClient);
            return;
        }

        const payload: RoomEvent = {client: requestingClient.getClientData()};
        this.room.namespace.to(this.room.owner.socket.id).emit(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, payload);
    }

    /**
     * EventHandler for GrantOwnerEvents
     * @param {Client} newOwner Client who will be the new owner
     * @param {Client} currOwner Client who should be current owner
     * @emits CLIENT_GRANTS_OWNER Emits to all clients
     * @payload {clientList, owner} A list of all clients and the owner
     */
    private handleGrantOwner(newOwner: Client, currOwner: Client = null): void
    {
        if (!newOwner) return;

        if (currOwner && currOwner.id !== this.room.owner.id)
        {
            this.handleRefuseOwner(newOwner);
            return;
        }

        this.room.changeOwner(newOwner);

        const payload: RoomEvent = {clientList: this.room.getClientList(), owner: this.room.owner.getClientData()}
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, payload);
    }

    /**
     * EventHandler for RefuseOwner
     * @param {Client} requestingClient Client who wanted to be the new owner
     * @emits CLIENT_REFUSES_REQUEST Emits to requesting client
     */
    private handleRefuseOwner(requestingClient: Client): void
    {
        if (!requestingClient) return;
        this.room.namespace.to(requestingClient.socket.id).emit(EVENTS.ROOM.CLIENT_REFUSES_REQUEST);
    }
}
