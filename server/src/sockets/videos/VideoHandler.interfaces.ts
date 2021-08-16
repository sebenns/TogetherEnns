import {VideoState} from './Video';

export interface VideoEvent
{
    videoId?: string;
    initiator: string;
    state: VideoState;
}

export interface VideoBufferEvent extends VideoEvent
{
    progress: number;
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

export interface BufferState
{
    buffered: boolean;
    progress: number;
    ready: boolean;
}
