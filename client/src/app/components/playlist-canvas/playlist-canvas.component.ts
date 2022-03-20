import {AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {PlaylistService, Video} from '../../services/playlist.service';
import {Subscription} from 'rxjs';
import {LangManager} from '../../../utils/LangManager';

@Component({
    selector   : 'app-playlist-canvas',
    templateUrl: './playlist-canvas.component.html',
    styleUrls  : ['./playlist-canvas.component.scss']
})
export class PlaylistCanvasComponent implements OnInit, OnDestroy, AfterViewInit
{
    @ViewChild('renderedVideosContainer') renderedVideosContainer: ElementRef;

    public renderedVideos: Video[] = [];
    public selectedTabIndex: number = 0;

    public lang = LangManager;

    private playlist: Video[] = [];
    private history: Video[] = [];

    private playlistSubscription: Subscription;
    private historySubscription: Subscription;

    constructor(private playlistService: PlaylistService) { }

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
    }

    public ngOnDestroy(): void
    {
        this.playlistSubscription.unsubscribe();
        this.historySubscription.unsubscribe();
    }

    public ngAfterViewInit(): void
    {
        this.renderedVideosContainer.nativeElement.addEventListener('wheel', (event: MouseEvent) =>
        {
            event.preventDefault();
            this.renderedVideosContainer.nativeElement.scrollLeft += Math.ceil((event as any).deltaY * 2);
        });
    }

    // Updates the current rendered videos in the canvas
    public updateRenderedVideos(): void
    {
        this.renderedVideos = this.selectedTabIndex === 0 ? this.playlist : this.history;
    }

    // Changes the current tabIndex and updates the rendered videos in the canvas
    public changeTabIndex(tabIndex: number): void
    {
        this.selectedTabIndex = tabIndex;
        this.updateRenderedVideos();
    }

    // Scrolls the rendered-videos container by given input
    public scrollRenderedVideosContainer(deltaY: number): void
    {
        this.renderedVideosContainer.nativeElement.scrollLeft += Math.ceil(deltaY);
    }
}
