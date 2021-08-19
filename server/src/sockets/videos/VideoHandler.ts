import {Video, YTVideo} from './Video';

const DEFAULT_VIDEO = 'a6Ky684jczg';

export class VideoHandler
{
    public playlist: Video[];
    public history: Video[];

    constructor()
    {
        this.playlist = [];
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
        const pos: number = this.playlist.findIndex((v: Video) => v.id === videoId);
        const swapTo: number = this.playlist.findIndex((v: Video) => v.id === swapVideoId);

        const temp: Video = this.playlist[pos];
        this.playlist[pos] = this.playlist[swapTo];
        this.playlist[swapTo] = temp;
    }

    // Removes provided videoId from current playlist
    public removeVideoFromPlaylist(videoId: string): boolean
    {
        const videoToRemove: number = this.playlist.findIndex((v: Video) => v.id === videoId);
        if (videoToRemove < 0) return false;
        this.playlist.slice(videoToRemove, 1);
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
        if (this.playlist.length === 0)
        {
            this.playlist.push(new YTVideo(DEFAULT_VIDEO));
        }
        return this.playlist[0];
    }

    // Sets the current video and moves the old to the history
    public setCurrentVideo(video: Video): void
    {
        if (this.playlist.length === 0)
        {
            this.playlist.push(video);
        }
        else
        {
            const lastVideo: Video = this.playlist[0];
            this.playlist[0] = video;
            this.addVideoToHistory(lastVideo);
        }
    }

    // Returns the next video, adds it to history and removes it from currentPlaylist
    public getNextVideo(): Video
    {
        if (this.playlist.length < 1) return this.getCurrentVideo();
        const nextVideo: Video = this.playlist[1];
        const lastVideo: Video = this.playlist[0];

        this.removeVideoFromPlaylist(lastVideo.id);
        this.addVideoToHistory(lastVideo);

        return nextVideo;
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
}
