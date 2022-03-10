import {Room} from './rooms/Room';
import {RoomListener} from './rooms/RoomListener';
import {SettingListener} from './settings/SettingListener';
import {Socket} from 'socket.io';
import {VideoPlayerListener} from './videos/VideoPlayerListener';
import {VideoManagerListener} from './videos/VideoManagerListener';
import {ClientListener} from './clients/ClientListener';

// Listener interface for SocketListener
export interface Listener
{
    readonly room: Room;

    listen(socket: Socket): void;
}

export class EventInitializer
{
    private readonly listener: { new(room) }[] = [
        RoomListener,
        SettingListener,
        ClientListener,
        VideoPlayerListener,
        VideoManagerListener
    ];

    public readonly instances: Listener[] = [];

    constructor(room: Room)
    {
        this.prepare(room);
    }

    // Creates instances out of given listener
    private prepare(room: Room): void
    {
        this.listener.forEach((listener) => this.instances.push(new listener(room)));
    }

    // Mounts listen events on call
    public mount(socket: Socket): void
    {
        this.instances.forEach((instance) => instance.listen(socket));
    }
}
