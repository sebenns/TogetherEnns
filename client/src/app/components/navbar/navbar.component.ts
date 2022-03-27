import {Component} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {AnimationItem} from 'lottie-web';
import {LangManager, Languages} from '../../../utils/LangManager';
import {LocalStorage} from '../../../utils/LocalStorage';
import {YouTubeParser} from '../../../utils/YouTubeParser';
import {RoomService} from '../../services/room.service';
import {EVENTS} from '../../app.events';
import {AlertService} from '../../services/alert.service';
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
    selector   : 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls  : ['./navbar.component.scss']
})
export class NavbarComponent
{

    public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};
    public playItem: AnimationItem;

    public youTubeUrl = '';
    public isYouTubeUrlValid = false;

    public lang = LangManager;
    public availLang = Object.values(Languages);
    private langStorage = new LocalStorage('language');

    constructor(private roomService: RoomService, private alert: AlertService) { }

    // EventHandler for changing the language
    public changeLanguage(langCode: Languages): void
    {
        this.langStorage.setItems(langCode);
        this.lang.setLanguage(langCode);
    }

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

        this.youTubeUrl = '';
        this.isYouTubeUrlValid = false;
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

        this.youTubeUrl = '';
        this.isYouTubeUrlValid = false;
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
        if (!parser.isValid()) return null;

        const info: VideoInfo = {
            initiator  : '',
            videoId    : '',
            currentTime: 0
        };
        info.initiator = this.roomService.namespace.id;
        info.videoId = parser.getId();
        info.currentTime = parser.getStartAtSecond() ?? 0;

        if (parser.getPlaylistId())
        {
            const videoIDs: string[] = await YouTubeScrapper.getPlaylistVideos(parser.getPlaylistId());
            if (!info.videoId && videoIDs.length > 0) info.videoId = videoIDs.shift();
            info.videoIds = videoIDs;
        }

        return info;
    }
}
