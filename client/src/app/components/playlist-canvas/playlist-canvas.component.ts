import {
    AfterViewInit,
    Component,
    ElementRef,
    HostListener,
    OnDestroy,
    OnInit,
    QueryList,
    ViewChild,
    ViewChildren
} from '@angular/core';
import {PlaylistService, Video} from '../../services/playlist.service';
import {Subscription} from 'rxjs';
import {LangManager} from '../../../utils/LangManager';
import {RoomService} from '../../services/room.service';
import {Permission, SettingData} from '../settings-panel/settings.interfaces';
import {VideoEvent, VideoStateChangeEvent, VideoSwapEvent} from '../video-player/video-player.interface';
import {EVENTS} from '../../app.events';
import {PlaylistCanvasEvent} from './playlist-canvas.interface';

@Component({
    selector   : 'app-playlist-canvas',
    templateUrl: './playlist-canvas.component.html',
    styleUrls  : ['./playlist-canvas.component.scss']
})
export class PlaylistCanvasComponent implements OnInit, OnDestroy, AfterViewInit
{
    @ViewChild('playlistCanvas') playlistCanvas: ElementRef;
    @ViewChild('renderedVideosContainer') renderedVideosContainer: ElementRef;
    @ViewChildren('video') renderedVideosItems: QueryList<ElementRef>;

    public renderedVideos: Video[] = [];
    public selectedTabIndex = 0;

    public lang = LangManager;

    public draggingVideo: Video;
    public isPlaylistShuffled = false;
    public isPlaylistLooped = false;

    private playlist: Video[] = [];
    private history: Video[] = [];

    private playlistSubscription: Subscription;
    private historySubscription: Subscription;
    private settingsSubscription: Subscription;

    constructor(private playlistService: PlaylistService, private roomService: RoomService) { }

    @HostListener('window:keydown.Tab', ['$event'])
    public onTabKeyDown(e)
    {
        if (!this.playlistCanvas.nativeElement?.classList.contains('show')) return;
        e.preventDefault();
        if (this.selectedTabIndex < 1) this.onChangeTabIndex(1);
        else this.onChangeTabIndex(0);
    }

    public ngOnInit(): void
    {
        this.playlistSubscription = this.playlistService.playlistChange.subscribe((playlist: Video[]) =>
        {
            this.playlist = playlist;
            this.updateRenderedVideos();
        });
        this.historySubscription = this.playlistService.historyChange.subscribe((history: Video[]) =>
        {
            this.history = history;
            this.updateRenderedVideos();
        });
        this.settingsSubscription = this.roomService.settingsChange.subscribe((settings: SettingData[]) =>
        {
            settings.forEach((s: SettingData) =>
            {
                switch (s.id)
                {
                    case Permission.ShufflePlaylist:
                        return this.isPlaylistShuffled = s.value;
                    case Permission.LoopPlaylist:
                        return this.isPlaylistLooped = s.value;
                }
            });
        });
    }

    public ngOnDestroy(): void
    {
        this.playlistSubscription.unsubscribe();
        this.historySubscription.unsubscribe();
        this.settingsSubscription.unsubscribe();
    }

    public ngAfterViewInit(): void
    {
        this.renderedVideosContainer.nativeElement.addEventListener('wheel', (event: MouseEvent) =>
        {
            event.preventDefault();
            this.renderedVideosContainer.nativeElement.scrollLeft += Math.ceil((event as any).deltaY * 2);
        });
    }

    public videoTrackBy(index: number, video: Video): string
    {
        return video.id;
    }

    public getVideoWidth(): number
    {
        return this.renderedVideosItems.first?.nativeElement?.offsetWidth ?? 250;
    }

    // Clears the playlist depending on the selectedTab
    public onClearPlaylist(): void
    {
        if (!this.isOwner()) return;

        const playlistEvent: PlaylistCanvasEvent = {
            initiator   : this.roomService.namespace.id,
            clearHistory: this.selectedTabIndex === 1,
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_CLEAR_PLAYLIST, playlistEvent);
    }

    // Swaps the provided video with the previous one in the rendered list
    public onSwapWithPrevious(video: Video): void
    {
        const previousIndex = this.renderedVideos.indexOf(video) - 1;
        if (previousIndex > -1) this.swapVideos(video, this.renderedVideos[previousIndex]);
    }

    // Swaps the provided video with the next one in the rendered list
    public onSwapWithNext(video: Video): void
    {
        const nextIndex = this.renderedVideos.indexOf(video) + 1;
        if (nextIndex < this.renderedVideos.length) this.swapVideos(video, this.renderedVideos[nextIndex]);
    }

    // DragStartEvent for video dragging
    public onVideoDragStart($event: DragEvent, draggingVideo: Video): void
    {
        this.draggingVideo = draggingVideo;
        const parentContainer: HTMLElement = ($event.target as HTMLElement).closest('.video');
        const imageElement: HTMLImageElement = parentContainer.querySelector('img');
        $event.dataTransfer.setDragImage(imageElement, imageElement.width / 2, imageElement.height / 2);
        this.renderedVideosItems.forEach((ref: ElementRef) =>
        {
            if (ref.nativeElement === parentContainer) return;
            ref.nativeElement.classList.add('dropzone');
        });
    }

    // DragEndEvent for video dragging
    public onVideoDragEnd(): void
    {
        this.draggingVideo = undefined;
        this.renderedVideosItems.forEach((ref: ElementRef) =>
        {
            ref.nativeElement.classList.remove('dropzone');
        });
    }

    // DragEnterEvent for video dragging
    public onVideoDragEnter($event: DragEvent): void
    {
        $event.preventDefault();
        const parentContainer: HTMLElement = ($event.target as HTMLElement).closest('.video');
        parentContainer.classList.add('active');
    }

    // DragLeveEvent for video dragging
    public onVideoDragLeave(): void
    {
        this.renderedVideosItems.forEach((ref: ElementRef) =>
        {
            ref.nativeElement.classList.remove('active');
        });
    }

    // DroppedEvent for video dragging
    public onVideoDropped(dropZone: Video): void
    {
        this.renderedVideosItems.forEach((ref: ElementRef) =>
        {
            ref.nativeElement.classList.remove('active');
            ref.nativeElement.classList.remove('dropzone');
        });

        if (dropZone.id !== this.draggingVideo.id) this.swapVideos(this.draggingVideo, dropZone);
        this.draggingVideo = undefined;
    }

    // Handles button click on "external btn", opens external web page in a new window
    public onOpenExternal(clickedVideo: Video): void
    {
        window.open(`https://www.youtube.com/watch?v=${clickedVideo.youtubeId}`, '_blank');
    }

    // Handles button click on "remove btn", removes the current selected video from playlist
    public onRemoveVideo(clickedVideo: Video): void
    {
        if (!this.hasPermission()) return;
        const payload: VideoEvent = {id: clickedVideo.id, state: null, initiator: this.roomService.namespace.id};
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_REMOVE_FROM_PLAYLIST, payload);
    }

    // Handles button click on "add btn", adds the current selected video to the playlist
    public onAddVideo(clickedVideo: Video): void
    {
        if (!this.hasPermission()) return;
        const payload: VideoEvent = {
            videoId: clickedVideo.youtubeId,
            state  : null,

            initiator: this.roomService.namespace.id
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_ADD_TO_PLAYLIST, payload);
    }

    // Handles button click on "play btn", plays the current selected video instantly
    public onPlayVideo(clickedVideo: Video): void
    {
        if (!this.hasPermission()) return;
        const payload: VideoStateChangeEvent = {
            id         : clickedVideo.id,
            initiator  : this.roomService.namespace.id,
            videoId    : clickedVideo.youtubeId,
            state      : null,
            currentTime: clickedVideo.currentTime,
            speed      : clickedVideo.speed
        };

        this.renderedVideos.splice(this.renderedVideos.indexOf(clickedVideo), 1);
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, payload);
    }

    // Changes the current tabIndex and updates the rendered videos in the canvas
    public onChangeTabIndex(tabIndex: number): void
    {
        this.selectedTabIndex = tabIndex;
        this.updateRenderedVideos();
    }

    // Scrolls the rendered-videos container by given input
    public onScrollRenderedVideosContainer(deltaY: number): void
    {
        this.renderedVideosContainer.nativeElement.scrollLeft += Math.ceil(deltaY);
    }

    // Checks if the current user has permission to use an action
    public hasPermission(): boolean
    {
        return !this.roomService.checkSetting(Permission.OnlyOwner) || this.isOwner();
    }

    // Checks if the current user is the owner of this room
    public isOwner(): boolean
    {
        return this.roomService.namespace.id === this.roomService.owner.socketId;
    }

    // Updates the current rendered videos in the canvas
    public updateRenderedVideos(): void
    {
        this.renderedVideos = this.selectedTabIndex === 0 ? this.playlist : this.history;
    }

    // EventEmitter for swapping videos
    public swapVideos(video: Video, toSwapWith: Video): void
    {
        if (!this.hasPermission()) return;

        const videoIndex = this.renderedVideos.indexOf(video);
        const swapWithIndex = this.renderedVideos.indexOf(toSwapWith);

        const temp: Video = this.renderedVideos[swapWithIndex];
        this.renderedVideos[swapWithIndex] = video;
        this.renderedVideos[videoIndex] = temp;

        const payload: VideoSwapEvent = {
            id        : video.id,
            initiator : this.roomService.namespace.id,
            state     : null,
            swapWithId: toSwapWith.id
        };
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_SWAP_VIDEO_POSITIONS, payload);
    }
}
