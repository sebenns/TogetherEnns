export interface VideoWidgetEvent
{
    playlist: Video[];
}

export interface Video
{
    id: string;
    youtubeId: string;
    currentTime: number;
    speed: number;
}
