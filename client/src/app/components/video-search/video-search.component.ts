import {Component} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {RoomService} from '../../services/room.service';
import {AlertService} from '../../services/alert.service';
import {YouTubeParser} from '../../../utils/YouTubeParser';
import {EVENTS} from '../../app.events';
import {Permission} from '../settings-panel/settings.interfaces';
import {YouTubeScrapper} from '../../../utils/YouTubeScrapper';

interface VideoInfo
{
    initiator: string;
    videoId: string;
    videoIds?: string[];
    currentTime: number;
}

@Component({
    selector   : 'app-video-search',
    templateUrl: './video-search.component.html',
    styleUrls  : ['./video-search.component.scss']
})
export class VideoSearchComponent
{

    public youTubeUrl = '';
    public isYouTubeUrlValid = false;
    public isLoading = false;

    public lang = LangManager;

    constructor(private roomService: RoomService, private alert: AlertService) { }

    // Checks the validity of the set YouTube Url
    public checkYouTubeValidity(): void
    {
        const parser = new YouTubeParser(this.youTubeUrl);
        this.isYouTubeUrlValid = parser.isValid();
    }

    // Adds video to the playlist of the current room
    public async onAddToPlaylist(): Promise<void>
    {
        const payload = await this.parseVideoInformation();
        if (!payload || !payload.videoId) return;
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_ADD_TO_PLAYLIST, payload);

        this.alert.info(
            this.lang.get('PLAYLIST_VIDEO_ADDED_TITLE'),
            this.lang.get('PLAYLIST_VIDEO_ADDED_MESSAGE'),
            10
        );
    }

    // Sets the as current playing
    public async onPlayVideo(): Promise<void>
    {
        const payload = await this.parseVideoInformation();
        if (!payload || !payload.videoId) return;
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, payload);

        if (this.roomService.checkSetting(Permission.OnlyOwner) && this.roomService.namespace.id !== this.roomService.owner.socketId)
        {
            this.alert.error(
                this.lang.get('PLAYLIST_VIDEO_STARTED_FROM_SEARCH_DENIED_TITLE'),
                this.lang.get('PLAYLIST_VIDEO_STARTED_FROM_SEARCH_DENIED_MESSAGE'),
                10
            );
            return;
        }

        this.alert.info(
            this.lang.get('PLAYLIST_VIDEO_STARTED_FROM_SEARCH_TITLE'),
            this.lang.get('PLAYLIST_VIDEO_STARTED_FROM_SEARCH_MESSAGE'),
            10
        );
    }

    // Parses video information and returns an object containing necessary info
    private async parseVideoInformation(): Promise<VideoInfo>
    {
        const parser = new YouTubeParser(this.youTubeUrl);

        this.youTubeUrl = '';
        this.isYouTubeUrlValid = false;
        if (!parser.isValid()) return null;
        this.isLoading = true;

        const info: VideoInfo = {
            initiator  : '',
            videoId    : '',
            currentTime: 0
        };
        info.initiator = this.roomService.namespace.id;
        info.videoId = parser.getId();
        info.currentTime = parser.getStartAtSecond() ?? 0;
        info.videoIds = parser.getPlaylistId() ? await YouTubeScrapper.getPlaylistVideos(parser.getPlaylistId(), parser.getId()) : [];

        this.isLoading = false;
        if (!info.videoId && info.videoIds.length > 0) info.videoId = info.videoIds.shift();
        info.videoIds.splice(info.videoIds.indexOf(info.videoId), 1);

        return info;
    }
}
