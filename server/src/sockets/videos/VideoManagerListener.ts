import {Listener} from '../EventInitializer';
import {Room} from '../rooms/Room';
import {Socket} from 'socket.io';
import {Client} from '../clients/Client';
import {EVENTS} from '../events';
import {VideoEvent, VideoStateChangeEvent, VideoSwapEvent} from './VideoHandler.interfaces';
import {Video, YTVideo} from './Video';
import {RoomEvent} from '../rooms/RoomListener';
import {Permission} from '../settings/Setting';
import {Utils} from '../../utils/Utils';

interface VideoManagerEvent
{
    initiator?: string;
    playlist?: Video[];
    history?: Video[];
    clearHistory?: boolean;
}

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

        socket.on(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, this.handleNextVideo.bind(this));
        socket.on(EVENTS.VIDEO_MANAGER.MANAGER_ADD_TO_PLAYLIST, this.handleAddToPlaylist.bind(this));
        socket.on(EVENTS.VIDEO_MANAGER.MANAGER_REMOVE_FROM_PLAYLIST, this.handleRemoveFromPlaylist.bind(this));
        socket.on(EVENTS.VIDEO_MANAGER.MANAGER_SWAP_VIDEO_POSITIONS, this.handleSwapVideosInPlaylist.bind(this));
        socket.on(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST, this.handleEmitPlaylist.bind(this));
        socket.on(EVENTS.VIDEO_MANAGER.MANAGER_CLEAR_PLAYLIST, this.handleClearPlaylist.bind(this));
    }

    /**
     * Emits an MANAGER_LOAD_NEXT_VIDEO event to all connected clients providing the next video
     * Emits an MANAGER_GET_PLAYLIST event after removing the provided video from playlist
     * @param {VideoStateChangeEvent} videoEvent containing information about the next video
     * @payload {VideoStateChangeEvent} StateChangeEvent with all information
     */
    private handleNextVideo(videoEvent: VideoStateChangeEvent): void
    {
        const client: Client = this.room.getClientBy(videoEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        const {videoId, videoIds, currentTime, id} = videoEvent;
        if (!videoId) return;

        const video: YTVideo = new YTVideo(videoId, currentTime);
        videoEvent.state = video.state;
        videoEvent.speed = video.speed;
        this.room.videoManager.setCurrentVideo(video);
        if (id) this.room.videoManager.removeVideoFromPlaylist(id);

        if (videoIds && videoIds.length > 0)
        {
            videoIds.forEach((id: string) => id && this.room.videoManager.addVideoToPlaylist(new YTVideo(id)));
        }

        this.handleEmitPlaylist();
        this.handleUnreadyClients();

        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, videoEvent);
    }

    /**
     * Emits an MANAGER_GET_PLAYLIST event to update client-side playlists afterwards and stores the added video in playlist
     * @param {VideoStateChangeEvent} videoEvent containing information about the video to add
     */
    private handleAddToPlaylist(videoEvent: VideoStateChangeEvent): void
    {
        const {videoId, videoIds, currentTime} = videoEvent;
        if (!videoId) return;

        const video: YTVideo = new YTVideo(videoId, currentTime);
        this.room.videoManager.addVideoToPlaylist(video);

        if (videoIds && videoIds.length > 0)
        {
            videoIds.forEach((id: string) => this.room.videoManager.addVideoToPlaylist(new YTVideo(id)));
        }

        this.handleEmitPlaylist();
    }

    /**
     * Emits an MANAGER_GET_PLAYLIST event after removing the provided video from playlist
     * @param {VideoEvent} videoEvent containing information about the video to remove
     */
    private handleRemoveFromPlaylist(videoEvent: VideoEvent): void
    {
        const client: Client = this.room.getClientBy(videoEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        const {id} = videoEvent;
        if (!id) return;

        this.room.videoManager.removeVideoFromPlaylist(id);
        this.handleEmitPlaylist();
    }

    /**
     * Emits an MANAGER_GET_PLAYLIST event after swapping videos in the playlist
     * @param {VideoSwapEvent} videoEvent containing information about the videos to swap
     */
    private handleSwapVideosInPlaylist(videoEvent: VideoSwapEvent): void
    {
        const client: Client = this.room.getClientBy(videoEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        const {id, swapWithId} = videoEvent;
        if (!id || !swapWithId) return;

        this.room.videoManager.swapVideosInPlaylist(id, swapWithId);
        this.handleEmitPlaylist();
    }

    /**
     * Emits an MANAGER_GET_PLAYLIST to all connected clients containing the current playlistIds
     * @payload {VideoManagerEvent} VideoManagerEvent with all videoManager relevant information
     */
    private handleEmitPlaylist(): void
    {
        const payload: VideoManagerEvent = {
            playlist: Utils.deepClone(this.room.videoManager.playlist),
            history : Utils.deepClone(this.room.videoManager.history)
        };
        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST, payload);
    }

    /**
     * Emits a CLIENT_LIST_UPDATE to all connected with false-set ready state.
     * @payload {RoomEvent} RoomEvent containing the clientList to update.
     */
    private handleUnreadyClients(): void
    {
        this.room.clients.forEach((client: Client) => client.data.ready = false);
        const roomEvent: RoomEvent = {clientList: this.room.getClientList()};
        this.room.namespace.emit(EVENTS.ROOM.CLIENT_LIST_UPDATE, roomEvent);
    }


    /**
     * Emits a MANAGER_GET_PLAYLIST to all connected clients after clearing either the history or the current playlist
     * @param {VideoManagerEvent} videoManagerEvent VideoManagerEvent containing the initiator and playlist boolean to clear
     */
    private handleClearPlaylist(videoManagerEvent: VideoManagerEvent): void
    {
        const client: Client = this.room.getClientBy(videoManagerEvent.initiator);
        if (this.room.checkSetting(Permission.OnlyOwner) && !this.room.clientIsOwner(client)) return;

        if (videoManagerEvent.clearHistory) this.room.videoManager.clearHistory();
        else this.room.videoManager.clearPlaylist();
        this.handleEmitPlaylist();
    }
}
