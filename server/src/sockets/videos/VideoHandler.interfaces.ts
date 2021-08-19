import {VideoState} from './Video';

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
