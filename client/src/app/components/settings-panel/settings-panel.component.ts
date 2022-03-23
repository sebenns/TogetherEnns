import {Component, OnInit} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {EVENTS} from '../../app.events';
import {Permission, PermLevel, Setting, SettingData} from './settings.interfaces';
import {LocalStorage} from '../../../utils/LocalStorage';
import {AlertService} from '../../services/alert.service';
import {RoomService} from '../../services/room.service';
import {VideoEvent} from '../video-player/video-player.interface';

@Component({
    selector   : 'app-settings-panel',
    templateUrl: './settings-panel.component.html',
    styleUrls  : ['./settings-panel.component.scss']
})
export class SettingsPanelComponent implements OnInit
{
    public lang = LangManager;

    public notStorage = new LocalStorage('notification');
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

    private ownerRequestTimer = false;
    private syncTimer = false;

    constructor(private alertService: AlertService, private roomService: RoomService) { }

    ngOnInit(): void
    {
        this.roomService.settingsChange.next(this.settings);
        this.listenOnEvents();
    }

    // PermissionChecker for visibility of settings
    public isSettingVisible(setting: Setting): boolean
    {
        switch (setting.perm?.view)
        {
            case PermLevel.OnlyUser:
                return this.roomService.namespace.id !== this.roomService.owner.socketId;
            case PermLevel.OnlyOwner:
                return this.roomService.namespace.id === this.roomService.owner.socketId;
            case PermLevel.All:
            default:
                return true;
        }
    }

    // EventHandler for toggling a provided setting
    public toggleSetting(setting: Setting): void
    {
        const payload: SettingData = {id: setting.perm.id, value: setting.value};

        switch (setting.perm?.set)
        {
            case PermLevel.OnlyOwner:
                if (this.roomService.namespace.id !== this.roomService.owner.socketId) return this.missingPermissionAlert(setting.title);
                this.roomService.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
                break;
            case PermLevel.OnlyUser:
                if (this.roomService.namespace.id === this.roomService.owner.socketId) return this.missingPermissionAlert(setting.title);
                this.roomService.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
                break;
            case PermLevel.All:
            default:
                this.roomService.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
        }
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
        {
            for (const setting of payload)
            {
                const settingToUpdate: Setting = this.settings.find((s: Setting) => s.perm?.id === setting.id);
                if (settingToUpdate) settingToUpdate.value = setting.value;
            }
        });

        this.roomService.namespace.on(EVENTS.SETTING.CLIENT_HAS_CHANGED, (payload: SettingData) =>
        {
            const setting = this.settings.find((s: Setting) => s.perm?.id === payload.id);
            if (setting) setting.value = payload.value;
        });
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
