export enum VideoState
{
    STARTED,
    STOPPED,
    ENDED,
    RATECHANGE,
}

export interface VideoEvent
{
    uid?: string;
    videoId?: string;
    initiator: string;
    state: VideoState;
}

export interface VideoStateChangeEvent extends VideoEvent
{
    currentTime: number;
    speed: number;
}

export interface VideoSeekEvent extends VideoEvent
{
    seekedTime: number;
}
