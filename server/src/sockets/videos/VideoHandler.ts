import {Video} from './Video';

export type VideoEvent = {}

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

    // Returns the next video, adds it to history and removes it from currentPlaylist
    public getNextVideo(pos: number = 0): Video
    {
        if (this.playlist.length === 0) return null;
        const nextVideo: Video = this.playlist[0];
        this.removeVideoFromPlaylist(nextVideo.id);
        this.addVideoToHistory(nextVideo);
        return nextVideo;
    }

    // Returns a video from the current history
    public getVideoFromHistory(videoId: string): Video
    {
        if (this.history.length === 0) return null;
        return this.history.find((v: Video) => v.id === videoId);
    }

    // Shuffles the current playlist
    public shufflePlaylist(): void
    {
        this.playlist.sort(() => Math.random() - 0.5);
    }
}
