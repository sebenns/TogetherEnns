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

    // Adds a provided video to current playlist
    public addVideoToPlaylist(video: Video): void
    {
        this.playlist.push(video);
    }

    // Adds a video to current history
    public addVideoToHistory(video: Video): void
    {
        this.history.unshift(video);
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

    // Returns the current video
    public getCurrentVideo(): Video
    {
        if (!this.currentVideo)
        {
            if (this.playlist.length === 0)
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

    // Returns the next video, adds it to history and removes it from currentPlaylist
    public getNextVideo(): Video
    {
        if (this.playlist.length < 1) return;
        if (this.currentVideo) this.addVideoToHistory(this.currentVideo);
        this.currentVideo = this.playlist[0];
        this.removeVideoFromPlaylist(this.playlist[0].id);

        return this.getCurrentVideo();
    }

    // Returns a video from the current history
    public getVideoFromHistory(videoId: string): Video
    {
        if (this.history.length === 0) return this.getCurrentVideo();
        return this.history.find((v: Video) => v.id === videoId);
    }

    // Shuffles the current playlist
    public shufflePlaylist(): void
    {
        this.playlist.sort(() => Math.random() - 0.5);
    }

    // Retrieves the playlist containing the provided videoId
    private getPlaylistByVideoId(videoId: string): Video[]
    {
        if (this.playlist.find((v) => v.id === videoId)) return this.playlist;
        if (this.history.find((v) => v.id === videoId)) return this.history;
        return [];
    }
}
