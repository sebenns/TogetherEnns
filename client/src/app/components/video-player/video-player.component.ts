import {Component, OnInit} from '@angular/core';
import {EVENTS} from '../../app.events';
import {VideoState, VideoStateChangeEvent} from './video-player.interface';
import {RoomService} from '../../services/room.service';
import {Permission} from '../settings-panel/settings.interfaces';

declare const YT;

const SYNC_DELAY = 2;

@Component({
    selector   : 'app-video-player',
    templateUrl: './video-player.component.html',
    styleUrls  : ['./video-player.component.scss']
})
export class VideoPlayerComponent implements OnInit
{
    public videoLayer = true;
    private player: typeof YT;

    constructor(private roomService: RoomService) { }

    public ngOnInit(): void
    {
        const settingsModalElement = document.getElementById('client-settings-modal');
        settingsModalElement.addEventListener('hidden.bs.modal', () => this.initPlayer(), {once: true});

        if (window['YT'])
        {
            return;
        }

        const tag: HTMLScriptElement = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag: HTMLScriptElement = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    // Initializes Youtube Iframe video after code has been downloaded
    public initPlayer(): void
    {
        if (!window['YT']) return;

        this.player = new YT.Player('video-player', {
            playerVars: {
                rel      : 0,
                disablekb: 0,
            },
            events    : {
                onReady             : this.onReady.bind(this),
                onStateChange       : this.onStateChange.bind(this),
                onPlaybackRateChange: this.handleClientRateEvent.bind(this),
            }
        });
        this.player.getIframe().setAttribute('allow', 'autoplay');
        this.roomService.player = this.player;
    }

    // Handler which handles the player ready event
    private onReady(): void
    {
        this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_GET_VIDEO);
        this.roomService.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_GET_VIDEO, (stateChangeEvent: VideoStateChangeEvent) =>
        {
            this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_GET_PLAYLIST);
            const {videoId, currentTime, state} = stateChangeEvent;

            this.player.loadVideoById(videoId, currentTime);
            this.reactOnVideoState(this.roomService.checkSetting(Permission.AutoPilot) && state !== VideoState.STOPPED ?
                VideoState.STARTED : state);
            this.listenOnSocketEvents();
        });
    }

    // Handler which handles player state changes
    private onStateChange(event): void
    {
        switch (event.data)
        {
            case YT.PlayerState.PLAYING:
                return this.handleClientPlayEvent();
            case YT.PlayerState.PAUSED:
                return this.handleClientPauseEvent();
            case YT.PlayerState.ENDED:
                return this.handleClientPauseEvent(true);
            case YT.PlayerState.BUFFERING:
                this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_PLAYER_READY);
                return;
        }
    }

    // Reacts on every start of a video
    private handleClientPlayEvent(): void
    {
        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.roomService.namespace.id,
            state      : VideoState.STARTED,
            currentTime: this.player.getCurrentTime(),
            speed      : this.player.getPlaybackRate(),
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO, stateChangeEvent);
    }

    // Reacts on every paused video, due to client or end of video
    private handleClientPauseEvent(ended: boolean = false): void
    {
        if (!this.player.getVideoLoadedFraction()) return;

        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.roomService.namespace.id,
            state      : VideoState.STOPPED,
            currentTime: this.player.getCurrentTime(),
            speed      : this.player.getPlaybackRate(),
        };

        if (!ended)
        {
            this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_STOPPED_VIDEO, stateChangeEvent);
            return;
        }

        stateChangeEvent.state = VideoState.ENDED;
        this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_FINISHED_VIDEO, stateChangeEvent);
        return;
    }

    // Reacts on rate changes of the video
    private handleClientRateEvent(): void
    {
        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.roomService.namespace.id,
            state      : VideoState.RATECHANGE,
            currentTime: this.player.getCurrentTime(),
            speed      : this.player.getPlaybackRate(),
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_CHANGED_SPEED, stateChangeEvent);
    }

    // Creates several listener on specific socket events
    private listenOnSocketEvents(): void
    {
        this.roomService.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                stateChangeEvent.state = VideoState.STARTED;
                this.syncPlayer(stateChangeEvent);
            }
        );

        this.roomService.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_STOPPED_VIDEO,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                stateChangeEvent.state = VideoState.STOPPED;
                this.syncPlayer(stateChangeEvent);
            }
        );

        this.roomService.namespace.on(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                const {videoId, currentTime, state} = stateChangeEvent;
                this.player.loadVideoById(videoId, currentTime);
                this.reactOnVideoState(this.roomService.checkSetting(Permission.AutoPilot) ? VideoState.STARTED : state);
            }
        );

        this.roomService.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_SYNC_VIDEO, this.syncPlayer.bind(this));
        this.roomService.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_CHANGED_SPEED, this.syncPlayer.bind(this));
    }

    // Sync player settings with provided information
    private syncPlayer(stateChangeEvent: VideoStateChangeEvent): void
    {
        const {currentTime, speed, state} = stateChangeEvent;
        this.player.setPlaybackRate(speed);

        const playerTime: number = this.player.getCurrentTime();
        if (playerTime < currentTime - SYNC_DELAY || playerTime > currentTime + SYNC_DELAY)
            this.player.seekTo(currentTime, true);

        this.reactOnVideoState(state);
    }

    // React on videoState for handling multiple state variations
    private reactOnVideoState(state: VideoState): void
    {
        if (state === VideoState.STOPPED || state === VideoState.ENDED) this.player.pauseVideo();
        else this.player.playVideo();
    }
}
