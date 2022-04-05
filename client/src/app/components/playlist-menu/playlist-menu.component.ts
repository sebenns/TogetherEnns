import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {Permission, PermLevel, Setting, SettingData} from '../settings-panel/settings.interfaces';
import {RoomService} from '../../services/room.service';
import {Subscription} from 'rxjs';
import {EVENTS} from '../../app.events';
import {AlertService} from '../../services/alert.service';

declare const bootstrap;

@Component({
    selector   : 'app-playlist-menu',
    templateUrl: './playlist-menu.component.html',
    styleUrls  : ['./playlist-menu.component.scss']
})
export class PlaylistMenuComponent implements OnInit, OnDestroy
{
    public lang = LangManager;
    public settings: Setting[] = [
        {
            title: 'PLAYLIST_MENU_BTN_PLAYLIST',
            img  : 'playlist_play',
            fn   : this.onTogglePlaylistCanvas,
            perm : {
                set : PermLevel.All,
                view: PermLevel.All
            }
        },
        {
            title    : 'PLAYLIST_MENU_BTN_SHUFFLE',
            img      : 'shuffle',
            activeImg: 'shuffle_on',
            value    : false,
            fn       : this.toggleSetting.bind(this),
            perm     : {
                id  : Permission.ShufflePlaylist,
                set : PermLevel.OnlyOwner,
                view: PermLevel.All
            }
        },
        {
            title    : 'PLAYLIST_MENU_BTN_REPEAT',
            img      : 'repeat',
            activeImg: 'repeat_on',
            value    : false,
            fn       : this.toggleSetting.bind(this),
            perm     : {
                id  : Permission.LoopPlaylist,
                set : PermLevel.OnlyOwner,
                view: PermLevel.All
            }
        }
    ];

    private settingsSubscription: Subscription;

    constructor(private roomService: RoomService, private alertService: AlertService) { }

    @HostListener('window:keydown.Control.p', ['$event'])
    public onKeyDown(e)
    {
        e.preventDefault();
        this.onTogglePlaylistCanvas();
    }

    public ngOnInit(): void
    {
        this.settingsSubscription = this.roomService.settingsChange.subscribe((settings: SettingData[]) =>
        {
            for (const setting of settings)
            {
                const settingToUpdate = this.settings.find((s) => s.perm?.id === setting.id);
                if (settingToUpdate) settingToUpdate.value = setting.value;
            }
        });
    }

    public ngOnDestroy(): void
    {
        this.settingsSubscription.unsubscribe();
    }

    // EventHandler for toggling a provided setting
    public toggleSetting(setting: Setting): void
    {
        const payload: SettingData = {id: setting.perm.id, value: setting.value};
        if (!this.roomService.checkPermLevel(setting.perm?.set)) this.missingPermissionAlert(setting.title);
        this.roomService.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
    }

    // Shows the playlist canvas
    public onTogglePlaylistCanvas(): void
    {
        const playlistCanvas: HTMLElement = document.getElementById('playlistCanvas');
        let canvasInstance = bootstrap.Offcanvas.getInstance(playlistCanvas);
        if (!canvasInstance) canvasInstance = new bootstrap.Offcanvas(playlistCanvas);
        canvasInstance?.toggle();
    }

    // Sends an alert if permissions are missing
    private missingPermissionAlert(title: string): void
    {
        this.alertService.error(
            this.lang.get('ROOM_SETTINGS_ERROR_MISSING_PERMISSIONS_TITLE'),
            this.lang.get('ROOM_SETTINGS_ERROR_MISSING_PERMISSIONS_MESSAGE', this.lang.get(title)),
            5
        );
    }
}
