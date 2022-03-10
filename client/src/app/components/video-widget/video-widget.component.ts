import {Component, OnInit} from '@angular/core';
import {RoomService} from '../../services/room.service';
import {Video, VideoWidgetEvent} from './video-widget.interface';
import {EVENTS} from '../../app.events';
import {VideoEvent, VideoStateChangeEvent} from '../video-player/video-player.interface';
import {LangManager} from '../../../utils/LangManager';
import {Permission} from '../settings-panel/settings.interfaces';
import {AlertService} from '../../services/alert.service';

@Component({
    selector   : 'app-video-widget',
    templateUrl: './video-widget.component.html',
    styleUrls  : ['./video-widget.component.scss']
})
export class VideoWidgetComponent implements OnInit
{
    public lang = LangManager;

    public playlist: Video[] = [];
    public selectedVideo: Video;

    constructor(private room: RoomService, private alert: AlertService) { }

    ngOnInit(): void
    {
        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST);
        this.initWidgetListener();
    }

    // Handles button click on "external btn", opens external web page in a new window
    public onOpenExternal(): void
    {
        window.open(`https://www.youtube.com/watch?v=${this.selectedVideo.youtubeId}`, '_blank');
    }

    // Handles button click on "remove btn", removes the current selected video from playlist
    public onRemoveVideo(): void
    {
        if (!this.checkWidgetPermissions()) return;
        const payload: VideoEvent = {id: this.selectedVideo.id, state: null, initiator: this.room.namespace.id};
        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_REMOVE_FROM_PLAYLIST, payload);

        this.alert.info(
            this.lang.get('VIDEO_WIDGET_REMOVED_VIDEO_TITLE'),
            this.lang.get('VIDEO_WIDGET_REMOVED_VIDEO_MESSAGE'),
            10
        );
    }

    // Handles button click on "play btn", plays the current selected video instantly
    public onPlayVideo(): void
    {
        if (!this.checkWidgetPermissions()) return;
        const payload: VideoStateChangeEvent = {
            initiator  : this.room.namespace.id,
            id         : this.selectedVideo.id,
            videoId    : this.selectedVideo.youtubeId,
            state      : null,
            currentTime: this.selectedVideo.currentTime,
            speed      : this.selectedVideo.speed
        };
        this.room.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, payload);
    }

    // Set ups listener to listen on video manager events thrown via sockets
    private initWidgetListener(): void
    {
        this.room.namespace.on(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST,
            (payload: VideoWidgetEvent) =>
            {
                this.playlist = payload.playlist;
                this.selectedVideo = this.playlist[0];
            }
        );
    }

    // Checks permissions for the video widget
    private checkWidgetPermissions(): boolean
    {
        if (this.room.checkSetting(Permission.OnlyOwner) && this.room.namespace.id !== this.room.owner.socketId)
        {
            this.alert.error(
                this.lang.get('VIDEO_WIDGET_NO_PERMISSIONS_TITLE'),
                this.lang.get('VIDEO_WIDGET_NO_PERMISSIONS_MESSAGE'),
                10
            );
            return false;
        }
        return true;
    }
}
