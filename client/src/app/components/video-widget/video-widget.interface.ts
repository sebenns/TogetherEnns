import {Video} from '../../services/playlist.service';

export interface VideoWidgetEvent
{
    playlist?: Video[];
    history?: Video[];
}
