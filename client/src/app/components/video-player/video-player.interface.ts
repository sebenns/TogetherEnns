export enum VideoState
{
    STARTED,
    STOPPED,
    ENDED,
    RATECHANGE,
}

export interface VideoEvent
{
    id?: string;
    videoId?: string;
    initiator: string;
    state: VideoState;
}

export interface VideoStateChangeEvent extends VideoEvent
{
    currentTime: number;
    speed: number;
}

export interface VideoSwapEvent extends VideoEvent
{
    swapWithId: string;
}
