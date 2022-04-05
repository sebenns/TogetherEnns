import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {EVENTS} from '../../app.events';
import {Permission, PermLevel, Setting, SettingData} from './settings.interfaces';
import {LocalStorage} from '../../../utils/LocalStorage';
import {AlertService} from '../../services/alert.service';
import {RoomService} from '../../services/room.service';
import {VideoEvent} from '../video-player/video-player.interface';
import {Subscription} from 'rxjs';

@Component({
    selector   : 'app-settings-panel',
    templateUrl: './settings-panel.component.html',
    styleUrls  : ['./settings-panel.component.scss']
})
export class SettingsPanelComponent implements OnInit, OnDestroy
{
    public lang = LangManager;

    public notStorage = new LocalStorage<boolean>('notification');
    public settings: Setting[] = [
        {
            title    : 'ROOM_SETTINGS_OWNER_ONLY',
            img      : 'voice_over_off',
            activeImg: 'record_voice_over',
            value    : false,
            fn       : this.toggleSetting.bind(this),
            perm     : {
                id  : Permission.OnlyOwner,
                set : PermLevel.OnlyOwner,
                view: PermLevel.All
            }
        },
        {
            title    : 'ROOM_SETTINGS_AUTOPLAY_VIDEO',
            img      : 'play_disabled',
            activeImg: 'play_arrow',
            value    : false,
            fn       : this.toggleSetting.bind(this),
            perm     : {
                id  : Permission.AutoPilot,
                set : PermLevel.OnlyOwner,
                view: PermLevel.All
            }
        },
        {
            title    : 'ROOM_SETTINGS_LOOP_VIDEO',
            img      : 'repeat',
            activeImg: 'repeat_on',
            value    : false,
            fn       : this.toggleSetting.bind(this),
            perm     : {
                id  : Permission.LoopVideo,
                set : PermLevel.OnlyOwner,
                view: PermLevel.All
            }
        },
        {
            title: 'ROOM_SETTINGS_SYNC_VIDEO',
            img  : 'ondemand_video',
            value: false,
            fn   : this.syncVideo.bind(this),
            perm : {
                set : PermLevel.All,
                view: PermLevel.All
            }
        },
        {
            title: 'ROOM_SETTINGS_REQUEST_OWNER',
            img  : 'outlined_flag',
            fn   : this.requestOwner.bind(this),
            perm : {
                set : PermLevel.OnlyUser,
                view: PermLevel.OnlyUser
            }
        },
        {
            title    : 'ROOM_SETTINGS_DISABLE_REQUESTS',
            img      : 'back_hand',
            activeImg: 'do_not_touch',
            value    : false,
            fn       : this.toggleSetting.bind(this),
            perm     : {
                id  : Permission.BlockRequestOwner,
                set : PermLevel.OnlyOwner,
                view: PermLevel.OnlyOwner
            }
        },
        {
            title    : 'ROOM_SETTINGS_DISABLE_NOTIFICATIONS',
            img      : 'notifications',
            activeImg: 'notifications_off',
            value    : !!this.notStorage.getItems(),
            fn       : this.toggleNotification.bind(this),
        }
    ];
    public toolTips: any[] = [];

    private settingsSubscription: Subscription;
    private ownerRequestTimer = false;
    private syncTimer = false;

    constructor(private alertService: AlertService, private roomService: RoomService) { }

    @HostListener('window:keydown.Alt.1', ['$event'])
    @HostListener('window:keydown.Alt.2', ['$event'])
    @HostListener('window:keydown.Alt.3', ['$event'])
    public onOnlyHostKeyDown(e)
    {
        e.preventDefault();
        if (e.key.isNaN) return;
        const permissionToToggle = this.settings[Number(e.key - 1)]?.perm?.id;
        this.toggleSettingByPermission(permissionToToggle);
    }

    public ngOnInit(): void
    {
        this.settingsSubscription = this.roomService.settingsChange.subscribe((settings: SettingData[]) =>
        {
            for (const setting of settings)
            {
                const settingToUpdate: Setting = this.settings.find((s: Setting) => s.perm?.id === setting.id);
                if (settingToUpdate) settingToUpdate.value = setting.value;
            }
        });
        this.listenOnEvents();
    }

    public ngOnDestroy(): void
    {
        this.settingsSubscription.unsubscribe();
    }

    // PermissionChecker for visibility of settings
    public isSettingVisible(setting: Setting): boolean
    {
        return this.roomService.checkPermLevel(setting.perm?.view);
    }

    // EventHandler for toggling a provided setting
    public toggleSetting(setting: Setting): void
    {
        const payload: SettingData = {id: setting.perm.id, value: setting.value};
        if (!this.roomService.checkPermLevel(setting.perm?.set)) this.missingPermissionAlert(setting.title);
        this.roomService.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
    }

    // EventHandler for toggling notifications
    public toggleNotification(setting: Setting): void
    {
        this.notStorage.setItems(!setting.value);
        setting.value = !setting.value;
    }

    // EventHandler for emitting a requestOwner event
    public requestOwner(): void
    {
        if (this.ownerRequestTimer)
        {
            this.alertService.error(
                this.lang.get('ROOM_SETTINGS_ERROR_OWNER_REQUEST_FLOOD_TITLE'),
                this.lang.get('ROOM_SETTINGS_ERROR_OWNER_REQUEST_FLOOD_MESSAGE'),
                5
            );
            return;
        }

        this.ownerRequestTimer = true;
        setTimeout(() => this.ownerRequestTimer = false, 15 * 1000);

        if (this.roomService.namespace.id === this.roomService.owner.socketId) return;
        this.roomService.namespace.emit(EVENTS.ROOM.CLIENT_REQUESTS_OWNER);

        this.alertService.info(
            this.lang.get('ROOM_SETTINGS_SUCCESS_OWNER_REQUEST_TITLE'),
            this.lang.get('ROOM_SETTINGS_SUCCESS_OWNER_REQUEST_MESSAGE'),
            15
        );
    }

    public syncVideo(): void
    {
        if (this.syncTimer)
        {
            this.alertService.error(
                this.lang.get('ROOM_SETTINGS_ERROR_SYNC_VIDEO_FLOOD_TITLE'),
                this.lang.get('ROOM_SETTINGS_ERROR_SYNC_VIDEO_FLOOD_MESSAGE'),
                5
            );
            return;
        }

        this.syncTimer = true;
        setTimeout(() => this.syncTimer = false, 5 * 1000);
        const payload: VideoEvent = {initiator: this.roomService.namespace.id, state: null};
        this.roomService.namespace.emit(EVENTS.VIDEO_PLAYER.CLIENT_SYNC_VIDEO, payload);

        this.alertService.info(
            this.lang.get('ROOM_SETTINGS_SUCCESS_SYNC_VIDEO_TITLE'),
            this.lang.get('ROOM_SETTINGS_SUCCESS_SYNC_VIDEO_MESSAGE'),
            5
        );
    }

    // EventListener for incoming events regarding settings
    private listenOnEvents(): void
    {
        this.roomService.namespace.on(EVENTS.SETTING.INITIALIZED_SETTINGS, (payload: SettingData[]) =>
            this.roomService.settingsChange.next(payload));

        this.roomService.namespace.on(EVENTS.SETTING.CLIENT_HAS_CHANGED, (payload: SettingData) =>
        {
            const setting = this.roomService.settings.find((s: SettingData) => s.id === payload.id);
            if (setting) setting.value = payload.value;
            this.roomService.settingsChange.next(this.roomService.settings);
        });
    }

    // Toggles a setting by provided permission identifier
    private toggleSettingByPermission(permission: Permission): void
    {
        const settingToToggle = this.settings.find((setting: Setting) => setting.perm.id === permission);
        this.toggleSetting(settingToToggle);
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
