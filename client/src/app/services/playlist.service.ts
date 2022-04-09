import {Injectable} from '@angular/core';
import {Subject} from 'rxjs';
import {sprintf} from 'sprintf-js';

const YOUTUBE_OEMBED_URI = 'https://youtube.com/oembed?url=https://www.youtube.com/watch?v=%s&format=json';

export interface Video
{
    id: string;
    youtubeId: string;
    currentTime: number;
    speed: number;
    info?: VideoInformation;
}

export interface VideoInformation
{
    title: string;
    author_name: string;
}

@Injectable({
    providedIn: 'root'
})
export class PlaylistService
{
    public playlist: Video[] = [];
    public history: Video[] = [];

    public playlistChange: Subject<Video[]> = new Subject<Video[]>();
    public historyChange: Subject<Video[]> = new Subject<Video[]>();

    constructor()
    {
        this.playlistChange.subscribe((val: Video[]) =>
        {
            this.playlist = val;
            this.playlist.forEach(async (video: Video) =>
            {
                video.info = await this.requestVideoInformation(video.youtubeId);
            });
        });
        this.historyChange.subscribe((val: Video[]) =>
        {
            this.history = val;
            this.history.forEach(async (video: Video) =>
            {
                video.info = await this.requestVideoInformation(video.youtubeId);
            });
        });
    }

    public async requestVideoInformation(videoId: string): Promise<VideoInformation>
    {
        try
        {
            const response = await fetch(sprintf(YOUTUBE_OEMBED_URI, videoId));
            return await response.json() as VideoInformation;
        }
        catch (e)
        {
            console.error('Could not retrieve any video information for requested videoId, because: ' + e.message);
            return null;
        }
    }
}
