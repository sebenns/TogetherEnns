import {Listener} from '../EventInitializer';
import {Room} from '../rooms/Room';
import {Socket} from 'socket.io';
import {Client} from '../clients/Client';
import {EVENTS} from '../events';
import {VideoStateChangeEvent} from './VideoHandler.interfaces';
import {Video, VideoState, YTVideo} from './Video';
import {RoomEvent} from '../rooms/RoomListener';
import {RateLimiterMemory, RateLimiterRes} from 'rate-limiter-flexible';
import {Permission} from '../settings/Setting';
import {Utils} from '../../utils/Utils';

export class VideoPlayerListener implements Listener
{
    public readonly room: Room;
    private rateLimiter = new RateLimiterMemory({
        points       : 10,
        duration     : 1,
        blockDuration: 5,
    });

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

        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_GET_VIDEO, () => this.handleGetVideo(client));
        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_PLAYER_READY, () => this.handleReady(client));
        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO, this.handlePlay.bind(this));
        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_STOPPED_VIDEO, this.handlePause.bind(this));
        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_SYNC_VIDEO, this.handleSyncTime.bind(this));
        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_CHANGED_SPEED, this.handleSpeedChange.bind(this));
        socket.on(EVENTS.VIDEO_PLAYER.CLIENT_FINISHED_VIDEO, this.handleFinish.bind(this));
    }

    /**
     * Emits an CLIENT_SET_VIDEO event containing current video information
     * @param {Client} client Initiator of this event
     * @payload {VideoStateChangeEvent} StateChangeEvent containing all information.
     */
    private handleGetVideo(client: Client): void
    {
        const currVideo: YTVideo = this.room.videoManager.getCurrentVideo() as YTVideo;
        const stateChangeEvent: VideoStateChangeEvent = {
            videoId    : currVideo.youtubeId,
            initiator  : client.socket.id,
            currentTime: currVideo.currentTime,
            speed      : currVideo.speed,
            state      : currVideo.state,
        };

        client.socket.emit(EVENTS.VIDEO_PLAYER.CLIENT_GET_VIDEO, stateChangeEvent);
    }

    /**
     * Emits an CLIENT_ROOM_LIST_UPDATE event containing not&-'ready' clients
     * @param {Client} client Initiator of this event
     * @payload {RoomEvent} RoomEvent containing current clientList
     */
    private handleReady(client: Client): void
    {
        const currClient: Client = this.room.getClientBy(client.socket.id);
        currClient.data.ready = true;

        const roomEvent: RoomEvent = {clientList: this.room.getClientList()};
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_LIST_UPDATE, roomEvent);
    }

    /**
     * Emits an CLIENT_STARTED_VIDEO event containing information about the current video state
     * @param {VideoStateChangeEvent} stateChangeEvent
     * @payload {VideoStateChangeEvent} StateChangeEvent containing all information.
     */
    private async handlePlay(stateChangeEvent: VideoStateChangeEvent): Promise<void>
    {
        const currVideo: Video = this.room.videoManager.getCurrentVideo();
        const client: Client = this.room.getClientBy(stateChangeEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        try
        {
            await this.rateLimiter.consume(client.id, 1);

            if (currVideo.state === VideoState.STARTED || !client) return;
            currVideo.currentTime = stateChangeEvent.currentTime;
            currVideo.start();
            client.socket.broadcast.emit(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO, stateChangeEvent);
        }
        catch (err)
        {
            if (err instanceof RateLimiterRes)
                client.socket.emit(EVENTS.RATE_LIMIT.EXCEEDED, {retry: err?.msBeforeNext});
        }
    }

    /**
     * Emits an CLIENT_STOPPED_VIDEO event containing information about the current video state
     * @param {VideoStateChangeEvent} stateChangeEvent provided by socket
     * @payload {VideoStateChangeEvent} StateChangeEvent containing all information.
     */
    private async handlePause(stateChangeEvent: VideoStateChangeEvent): Promise<void>
    {
        const currVideo: Video = this.room.videoManager.getCurrentVideo();
        const client: Client = this.room.getClientBy(stateChangeEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        try
        {
            await this.rateLimiter.consume(client.id, 1);

            if (currVideo.state === VideoState.STOPPED || !client) return;
            currVideo.stop();
            currVideo.currentTime = stateChangeEvent.currentTime;
            client.socket.broadcast.emit(EVENTS.VIDEO_PLAYER.CLIENT_STOPPED_VIDEO, stateChangeEvent);
        }
        catch (err)
        {
            if (err instanceof RateLimiterRes)
                client.socket.emit(EVENTS.RATE_LIMIT.EXCEEDED, {retry: err?.msBeforeNext});
        }
    }

    /**
     * Emits an CLIENT_SYNC_TIME event containing information about the current video state
     * @param {VideoStateChangeEvent} stateChangeEvent provided by socket
     * @payload {VideoStateChangeEvent} StateChangeEvent containing all information.
     */
    private handleSyncTime(stateChangeEvent: VideoStateChangeEvent): void
    {
        const currVideo: Video = this.room.videoManager.getCurrentVideo();
        const client: Client = this.room.getClientBy(stateChangeEvent.initiator);

        if (stateChangeEvent.state === null) stateChangeEvent.state = currVideo.state;
        stateChangeEvent.currentTime = currVideo.currentTime;

        if (this.room.checkSetting(Permission.OnlyOwner) && this.room.clientIsOwner(client))
        {
            this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_SYNC_VIDEO, stateChangeEvent);
        }
        else
        {
            client.socket.emit(EVENTS.VIDEO_PLAYER.CLIENT_SYNC_VIDEO, stateChangeEvent);
        }
    }

    /**
     * Emits an CLIENT_CHANGED_SPEED event containing information about the current video state
     * @param {VideoStateChangeEvent} stateChangeEvent provided by socket
     * @payload {VideoStateChangeEvent} StateChangeEvent containing all information
     */
    private handleSpeedChange(stateChangeEvent: VideoStateChangeEvent): void
    {
        const currVideo: Video = this.room.videoManager.getCurrentVideo();
        const client: Client = this.room.getClientBy(stateChangeEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        if (currVideo.state === VideoState.RATECHANGE || !client) return;
        client.socket.broadcast.emit(EVENTS.VIDEO_PLAYER.CLIENT_CHANGED_SPEED, stateChangeEvent);
        currVideo.rateChange(stateChangeEvent.speed);
    }

    /**
     * Emits an MANAGER_GET_PLAYLIST to all connected clients containing the current playlistIds
     * @payload {VideoManagerEvent} VideoManagerEvent with all videoManager relevant information
     */
    private handleEmitPlaylist(): void
    {
        const playlists: { playlist: Video[], history: Video[] } = {
            playlist: Utils.deepClone(this.room.videoManager.playlist),
            history : Utils.deepClone(this.room.videoManager.history)
        };
        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST, playlists);
    }

    /**
     * Emits an CLIENT_FINISHED_VIDEO, because a video has ended
     * @param {VideoStateChangeEvent} stateChangeEvent provided by socket
     */
    private handleFinish(stateChangeEvent: VideoStateChangeEvent): void
    {
        const currVideo: Video = this.room.videoManager.getCurrentVideo();
        const client: Client = this.room.getClientBy(stateChangeEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        // Loops the video if setting has been set
        if (this.room.checkSetting(Permission.LoopVideo))
        {
            currVideo.reset();
            currVideo.start();
            stateChangeEvent.currentTime = currVideo.currentTime;
            this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO, stateChangeEvent);
            return;
        }

        // Loops the playlist if setting has been set
        if (this.room.checkSetting(Permission.LoopPlaylist) && this.room.videoManager.isPlaylistEmpty())
        {
            this.room.videoManager.restorePlaylistFromHistory();
        }

        if (currVideo.state === VideoState.ENDED || !client) return;
        currVideo.finish();

        // Check if a new video is waiting in the playlist
        const isShuffled: boolean = this.room.checkSetting(Permission.ShufflePlaylist);
        const video: YTVideo = this.room.videoManager.getNextVideo(isShuffled) as YTVideo;
        if (!video) return;

        const payload: VideoStateChangeEvent = {
            videoId    : video.youtubeId,
            currentTime: video.currentTime,
            speed      : video.speed,
            state      : video.state,
            initiator  : stateChangeEvent.initiator
        };
        this.handleEmitPlaylist();
        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, payload);
    }
}
