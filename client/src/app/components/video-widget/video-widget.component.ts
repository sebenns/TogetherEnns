import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {RoomService} from '../../services/room.service';
import {VideoWidgetEvent} from './video-widget.interface';
import {EVENTS} from '../../app.events';
import {VideoEvent, VideoState, VideoStateChangeEvent} from '../video-player/video-player.interface';
import {LangManager} from '../../../utils/LangManager';
import {Permission, SettingData} from '../settings-panel/settings.interfaces';
import {AlertService} from '../../services/alert.service';
import {PlaylistService, Video} from '../../services/playlist.service';
import {Subscription} from 'rxjs';

@Component({
    selector   : 'app-video-widget',
    templateUrl: './video-widget.component.html',
    styleUrls  : ['./video-widget.component.scss']
})
export class VideoWidgetComponent implements OnInit, OnDestroy
{
    public lang = LangManager;

    public isPlaylistShuffled = false;
    public isPlaylistLooped = false;
    public isVideoLooped = false;

    public playlist: Video[] = [];
    public playlistSubscription: Subscription;
    public settingsSubscription: Subscription;
    public selectedVideo: Video;

    constructor(private roomService: RoomService, private playlistService: PlaylistService, private alert: AlertService) { }

    @HostListener('window:keydown.Control.ArrowRight', ['$event'])
    public onArrowRightKeyDown(e)
    {
        e.preventDefault();
        if (this.isPlaylistShuffled || !this.selectedVideo || this.playlist.length === 0) return;
        if (this.playlist.indexOf(this.selectedVideo) === this.playlist.length - 1) return;
        this.selectedVideo = this.playlist[this.playlist.indexOf(this.selectedVideo) + 1];
    }

    @HostListener('window:keydown.Control.ArrowLeft', ['$event'])
    public onArrowLeftKeyDown(e)
    {
        e.preventDefault();
        if (this.isPlaylistShuffled || !this.selectedVideo || this.playlist.length === 0) return;
        if (this.playlist.indexOf(this.selectedVideo) === 0) return;
        this.selectedVideo = this.playlist[this.playlist.indexOf(this.selectedVideo) - 1];
    }

    @HostListener('window:keydown.Control.Space', ['$event'])
    public onSpaceKeyDown(e)
    {
        e.preventDefault();
        if (!this.selectedVideo) return;
        if (this.isPlaylistShuffled) this.onNextVideo();
        else this.onPlayVideo();
    }

    public ngOnInit(): void
    {
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST);
        this.playlistSubscription = this.playlistService.playlistChange.subscribe((playlist: Video[]) =>
        {
            this.playlist = playlist;
            this.selectedVideo = this.playlist[0];
        });
        this.settingsSubscription = this.roomService.settingsChange.subscribe((settings: SettingData[]) =>
        {
            settings.forEach((s: SettingData) =>
            {
                switch (s.id)
                {
                    case Permission.ShufflePlaylist:
                        return this.isPlaylistShuffled = s.value;
                    case Permission.LoopVideo:
                        return this.isVideoLooped = s.value;
                    case Permission.LoopPlaylist:
                        return this.isPlaylistLooped = s.value;
                }
            });
        });
        this.initWidgetListener();
    }

    public ngOnDestroy(): void
    {
        this.playlistSubscription.unsubscribe();
        this.settingsSubscription.unsubscribe();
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
        const payload: VideoEvent = {id: this.selectedVideo.id, state: null, initiator: this.roomService.namespace.id};
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_REMOVE_FROM_PLAYLIST, payload);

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
            initiator  : this.roomService.namespace.id,
            id         : this.selectedVideo.id,
            videoId    : this.selectedVideo.youtubeId,
            state      : null,
            currentTime: this.selectedVideo.currentTime,
            speed      : this.selectedVideo.speed
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, payload);
    }

    // Handles the 'on-next-video' feature if playlist is shuffled
    public onNextVideo(): void
    {
        if (!this.checkWidgetPermissions()) return;

        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.roomService.namespace.id,
            state      : VideoState.ENDED,
            currentTime: undefined,
            speed      : undefined
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_FINISHED_VIDEO, stateChangeEvent);
    }

    // Set ups listener to listen on video manager events thrown via sockets
    private initWidgetListener(): void
    {
        this.roomService.namespace.on(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST, (payload: VideoWidgetEvent) =>
        {
            this.playlistService.playlistChange.next(payload.playlist);
            if (payload.history !== undefined) this.playlistService.historyChange.next(payload.history);
        });
    }

    // Checks permissions for the video widget
    private checkWidgetPermissions(): boolean
    {
        if (this.roomService.checkSetting(Permission.OnlyOwner) && this.roomService.namespace.id !== this.roomService.owner.socketId)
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
