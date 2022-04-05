import {v4 as uuidv4} from 'uuid';
import {SpecialChar, Utils} from '../../utils/Utils';

export enum VideoState
{
    STARTED,
    STOPPED,
    ENDED,
    RATECHANGE,
}

export class Video
{
    public readonly id: string;
    public currentTime: number = 0;
    public speed: number = 1;
    public state: VideoState = VideoState.STOPPED;

    private interval: any;

    constructor(startTime: number = 0)
    {
        this.id = uuidv4();
        this.currentTime = startTime;
    }

    public equals(video: Video): boolean
    {
        return video.id === this.id;
    }

    public start(): void
    {
        if (this.interval) clearInterval(this.interval);

        this.state = VideoState.STARTED;
        this.interval = setInterval(() =>
        {
            this.currentTime += this.speed;
        }, 1000);
    }

    public stop(): void
    {
        this.state = VideoState.STOPPED;
        clearInterval(this.interval);
        this.interval = undefined;
    }

    public finish(): void
    {
        this.state = VideoState.ENDED;
        this.stop();
    }

    public rateChange(speed: number): void
    {
        this.state = VideoState.RATECHANGE;
        this.speed = speed;
    }

    public seek(time: number): void
    {
        this.currentTime = time;
    }

    public reset(): void
    {
        this.state = VideoState.STOPPED;
        this.currentTime = 0;
    }
}

export class YTVideo extends Video
{
    public youtubeId: string;

    constructor(youtubeId: string, startTime: number = 0)
    {
        super(startTime);
        this.youtubeId = Utils.replaceSpecialChars(youtubeId, SpecialChar.html);
    }

    public equals(video: Video): boolean
    {
        return super.equals(video) && this.youtubeId === this.youtubeId;
    }
}
