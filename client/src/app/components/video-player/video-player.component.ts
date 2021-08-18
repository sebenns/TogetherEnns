import {Component, OnInit} from '@angular/core';
import {EVENTS} from '../../app.events';
import {VideoState, VideoStateChangeEvent} from './video-player.interface';
import {RoomService} from '../../services/room.service';
import {AnimationOptions} from 'ngx-lottie';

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
    public playAnim: AnimationOptions = {path: '/assets/animations/pulsing_play_button.json'};

    private player: typeof YT;

    constructor(private room: RoomService) { }

    public ngOnInit(): void
    {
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
        this.player.h.setAttribute('allow', 'autoplay');
        this.room.player = this.player;
    }

    // Handler which handles the player ready event
    private onReady(): void
    {
        this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_GET_VIDEO);
        this.room.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_GET_VIDEO, (stateChangeEvent: VideoStateChangeEvent) =>
        {
            const {videoId, currentTime, state} = stateChangeEvent;

            this.player.loadVideoById(videoId, currentTime);
            this.reactOnVideoState(state);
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
                this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_PLAYER_READY);
                return;
        }
    }

    // Reacts on every start of a video
    private handleClientPlayEvent(): void
    {
        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.room.namespace.id,
            state      : VideoState.STARTED,
            currentTime: this.player.getCurrentTime(),
            speed      : this.player.getPlaybackRate(),
        };
        this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO, stateChangeEvent);
    }

    // Reacts on every paused video, due to client or end of video
    private handleClientPauseEvent(ended: boolean = false): void
    {
        if (!this.player.getVideoLoadedFraction()) return;

        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.room.namespace.id,
            state      : VideoState.STOPPED,
            currentTime: this.player.getCurrentTime(),
            speed      : this.player.getPlaybackRate(),
        };

        if (!ended)
        {
            this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_STOPPED_VIDEO, stateChangeEvent);
            return;
        }

        stateChangeEvent.state = VideoState.ENDED;
        this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_FINISHED_VIDEO, stateChangeEvent);
        return;
    }

    // Reacts on rate changes of the video
    private handleClientRateEvent(): void
    {
        const stateChangeEvent: VideoStateChangeEvent = {
            initiator  : this.room.namespace.id,
            state      : VideoState.RATECHANGE,
            currentTime: this.player.getCurrentTime(),
            speed      : this.player.getPlaybackRate(),
        };
        this.room.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_CHANGED_SPEED, stateChangeEvent);
    }

    // Creates several listener on specific socket events
    private listenOnSocketEvents(): void
    {
        this.room.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_STARTED_VIDEO,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                this.syncPlayer(stateChangeEvent);
                this.player.playVideo();
            }
        );

        this.room.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_STOPPED_VIDEO,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                this.syncPlayer(stateChangeEvent);
                this.player.pauseVideo();
            }
        );

        this.room.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_SYNC_VIDEO,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                const {state} = stateChangeEvent;
                this.syncPlayer(stateChangeEvent);
                this.reactOnVideoState(state);
            }
        );

        this.room.namespace.on(EVENTS.VIDEO_PLAYER.CLIENT_CHANGED_SPEED,
            (stateChangeEvent: VideoStateChangeEvent) =>
            {
                const {state} = stateChangeEvent;
                this.syncPlayer(stateChangeEvent);
                this.reactOnVideoState(state);
            }
        );
    }

    // Sync player settings with provided information
    private syncPlayer(stateChangeEvent: VideoStateChangeEvent): void
    {
        const {currentTime, speed} = stateChangeEvent;
        this.player.setPlaybackRate(speed);
        const playerTime: number = this.player.getCurrentTime();
        if (playerTime > currentTime - SYNC_DELAY && playerTime < currentTime + SYNC_DELAY) return;
        this.player.seekTo(currentTime, true);
    }

    // React on videoState for handling multiple state variations
    private reactOnVideoState(state: VideoState): void
    {
        if (state === VideoState.STOPPED || state === VideoState.ENDED)
            this.player.pauseVideo();
        else
            this.player.playVideo();
    }
}
