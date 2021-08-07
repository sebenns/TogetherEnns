import {Listener} from '../EventInitializer';
import {Room} from '../rooms/Room';
import {Socket} from 'socket.io';
import {Client} from '../clients/Client';
import {EVENTS} from '../events';

export class VideoPlayerListener implements Listener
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

        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_PLAYER_READY, () =>
        {

        });
    }

    private handleJoin(): void
    {

    }

    private handleBuffered(): void
    {

    }


    private handlePlay(): void
    {

    }

    private handlePause(): void
    {

    }

    private handleTimeUpdated(): void
    {

    }

    private handleRateChange(): void
    {

    }

    private handleEnded(): void
    {

    }
}
