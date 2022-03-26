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
    public onAddToPlaylist(): void
    {
        const payload = this.parseVideoInformation();
        if (!payload) return;
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_ADD_TO_PLAYLIST, payload);

        this.youTubeUrl = '';
        this.isYouTubeUrlValid = false;

        this.alert.info(
            this.lang.get('PLAYLIST_VIDEO_ADDED_TITLE'),
            this.lang.get('PLAYLIST_VIDEO_ADDED_MESSAGE'),
            10
        );
    }

    // Sets the as current playing
    public onPlayVideo(): void
    {
        const payload = this.parseVideoInformation();
        if (!payload) return;
        this.roomService.namespace.emit(EVENTS.VIDEO_MANAGER.MANAGER_LOAD_NEXT_VIDEO, payload);

        this.youTubeUrl = '';
        this.isYouTubeUrlValid = false;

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
    private parseVideoInformation(): { videoId: string; currentTime: number }
    {
        const parser = new YouTubeParser(this.youTubeUrl);
        if (!parser.isValid()) return null;

        const info: { initiator: string; videoId: string; currentTime: number } = {
            initiator  : '',
            videoId    : '',
            currentTime: 0
        };
        info.initiator = this.roomService.namespace.id;
        info.videoId = parser.getId();
        info.currentTime = parser.getStartAtSecond() ?? 0;

        return info;
    }
}
