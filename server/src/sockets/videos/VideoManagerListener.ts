import {Listener} from '../EventInitializer';
import {Room} from '../rooms/Room';
import {Socket} from 'socket.io';
import {Client} from '../clients/Client';
import {EVENTS} from '../events';
import {VideoStateChangeEvent} from './VideoHandler.interfaces';
import {YTVideo} from './Video';

export class VideoManagerListener implements Listener
{
    public readonly room: Room;

    constructor(room: Room)
    {
        this.room = room;
    }

    public listen(socket: Socket): void
    {
        const client = new Client(socket.request['session'].id).setSocket(socket);
        client.setName(socket.request['session'].client?.name);

        socket.on(EVENTS.VIDEO_MANAGER.LOAD_NEXT_VIDEO, this.handleNextVideo.bind(this));
    }

    /**
     * Emits an VIDEO_MANAGER_NEXT_VIDEO event to all connected clients providing the next video
     * @param {VideoStateChangeEvent} videoEvent containing information about the next video
     * @payload {VideoStateChangeEvent} StateChangeEvent with all information
     */
    private handleNextVideo(videoEvent: VideoStateChangeEvent)
    {
        const {videoId, currentTime} = videoEvent;
        if (videoId === undefined || currentTime === undefined) return;

        const video: YTVideo = new YTVideo(videoId, currentTime);
        videoEvent.state = video.state;
        videoEvent.speed = video.speed;
        this.room.videoManager.setCurrentVideo(video);

        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.LOAD_NEXT_VIDEO, videoEvent);
    }
}
