import {Socket} from 'socket.io';
import {Room} from '../rooms/Room';
import {Listener} from '../EventInitializer';
import {EVENTS} from '../events';
import {Setting} from './Setting';
import {Client} from '../clients/Client';

export class SettingListener implements Listener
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
        const settings: Setting[] = this.room.settings;
        socket.emit(EVENTS.SETTING.INITIALIZED_SETTINGS, settings);
    }

    /**
     * Sets up listener after a socket connection has been initialized
     * @param {Socket} socket Socket, which has connected to this room
     */
    public listen(socket: Socket): void
    {
        const client = new Client(socket.request['session'].id).setSocket(socket);
        client.setName(socket.request['session'].client?.name);

        socket.on(EVENTS.SETTING.CLIENT_HAS_CHANGED, (payload: Setting) => this.handleUpdate(payload, client));
    }

    /**
     * EventHandler for SettingUpdates
     * @param {Setting} setting Setting to update
     * @param {Client} client Client who invoked this event
     * @emits CLIENT_HAS_CHANGED Emits to all clients
     * @payload {setting} Updated setting
     */
    private handleUpdate(setting: Setting, client: Client): void
    {
        if (!setting || client.id !== this.room.owner.id) return;
        setting.value = !setting.value;
        this.room.changeSetting(setting);
        this.room.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, setting);
    }
}
