import {Listener} from '../EventInitializer';
import {Room} from '../rooms/Room';
import {Socket} from 'socket.io';
import {Client, ClientData} from './Client';
import {EVENTS} from '../events';
import {RoomEvent} from '../rooms/RoomListener';

export class ClientListener implements Listener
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
        client.setName(socket.request['session'].client?.name);

        socket.on(EVENTS.CLIENT.CLIENT_CHANGED_NAME, (payload: RoomEvent) => this.handleClientChangedName(payload, client));
    }

    /**
     * Handles the change of a clients name. If the name is still the same nothing will happen.
     * @param {RoomEvent} payload Contains the new name to set in session and in clientList.
     * @param {Client} client Client that has initiated this event.
     * @emits CLIENT_CHANGED_NAME Sending updated client data to all clients.
     * @payload {client} Updated client data.
     */
    public handleClientChangedName(payload: RoomEvent, client: Client): void
    {
        const clientData: ClientData = payload.client;
        const connectedClient = this.room.getClientBy(null, client.id);
        if (!connectedClient || clientData.name === connectedClient.name) return;

        clientData.name?.slice(0, 24);
        connectedClient.setName(clientData.name);
        connectedClient.socket.request['session'].client.name = connectedClient.name;
        connectedClient.socket.request['session'].save();

        const eventLoad: RoomEvent = {client: connectedClient.getClientData()};
        this.room.namespace.emit(EVENTS.CLIENT.CLIENT_CHANGED_NAME, eventLoad);
    }
}
