import {Video, YTVideo} from './Video';

const DEFAULT_VIDEO = '5N8A89YmZb4';

export class VideoHandler
{
    public playlist: Video[];
    public history: Video[];
    public currentVideo: Video;

    constructor()
    {
        this.playlist = [new YTVideo('hmpJqJLsR48'),
            new YTVideo('qNIhngowViI'),
            new YTVideo('zx1bsuOvOGw'),
            new YTVideo('a2Aq00n2PIs'),
            new YTVideo('QF-PvlyheVc'),
            new YTVideo('D7MMMNTQ7H0'),
            new YTVideo('D7MMMNTQ7H0'),
            new YTVideo('hmpJqJLsR48'),
        ];
        this.history = [];
    }

    // Returns true if the current playlist is empty
    public isPlaylistEmpty(): boolean
    {
        return this.playlist.length === 0;
    }

    // Clears the current playlist
    public clearPlaylist(): void
    {
        this.playlist = [];
    }

    // Clears the current history
    public clearHistory(): void
    {
        this.history = [];
    }

    // Clears the current video
    public clearCurrentVideo(): void
    {
        this.currentVideo = undefined;
    }

    // Returns the current video
    public getCurrentVideo(): Video
    {
        if (!this.currentVideo)
        {
            if (this.isPlaylistEmpty())
            {
                this.currentVideo = new YTVideo(DEFAULT_VIDEO);
            }
            else
            {
                this.getNextVideo();
            }
        }
        return this.currentVideo;
    }

    // Sets the current video and moves the old to the history
    public setCurrentVideo(video: Video): void
    {
        if (!this.currentVideo)
        {
            this.currentVideo = video;
        }
        else
        {
            this.addVideoToHistory(this.currentVideo);
            this.currentVideo = video;
        }
    }

    // Adds a provided video to current playlist
    public addVideoToPlaylist(video: Video): void
    {
        if (this.playlist.length > 99) this.playlist.pop();
        this.playlist.push(video);
    }

    // Adds a video to current history
    public addVideoToHistory(video: Video): void
    {
        this.currentVideo.finish();
        this.currentVideo.reset();
        this.history.unshift(video);
        if (this.history.length > 99) this.history.pop();
    }

    // Swaps the position of a video with the position of another video
    public swapVideosInPlaylist(videoId: string, swapVideoId: string): void
    {
        const playlist: Video[] = this.getPlaylistByVideoId(videoId);
        if (playlist.length === 0) return;

        const pos: number = playlist.findIndex((v: Video) => v.id === videoId);
        const swapTo: number = playlist.findIndex((v: Video) => v.id === swapVideoId);

        const temp: Video = playlist[pos];
        playlist[pos] = playlist[swapTo];
        playlist[swapTo] = temp;
    }

    // Removes provided videoId from current playlist
    public removeVideoFromPlaylist(videoId: string): boolean
    {
        const playlist: Video[] = this.getPlaylistByVideoId(videoId);
        const videoToRemove = playlist.findIndex((v: Video) => v.id === videoId);

        if (videoToRemove < 0) return false;
        playlist.splice(videoToRemove, 1);
        return true;
    }

    // Replenishes current playlist with videos from history
    public restorePlaylistFromHistory(): void
    {
        this.addVideoToHistory(this.getCurrentVideo());
        this.clearCurrentVideo();
        this.history.reverse();
        this.history.forEach((video: Video) => this.addVideoToPlaylist(video));
        this.clearHistory();
    }

    // Returns the next video, adds it to history and removes it from currentPlaylist
    public getNextVideo(isRandom: boolean = false): Video
    {
        if (this.isPlaylistEmpty()) return;
        const nextVideo: Video = this.playlist[isRandom ? Math.floor(Math.random() * this.playlist.length) : 0];
        this.setCurrentVideo(nextVideo);
        this.removeVideoFromPlaylist(this.getCurrentVideo().id);

        return this.getCurrentVideo();
    }

    // Retrieves the playlist containing the provided videoId
    private getPlaylistByVideoId(videoId: string): Video[]
    {
        if (this.playlist.find((v) => v.id === videoId)) return this.playlist;
        if (this.history.find((v) => v.id === videoId)) return this.history;
        return [];
    }
}
