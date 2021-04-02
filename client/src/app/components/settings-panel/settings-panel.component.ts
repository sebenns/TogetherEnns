import {AfterViewInit, Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {Socket} from 'socket.io-client';
import {Client} from '../../interfaces/Client';
import {EVENTS} from '../../app.events';
import {Permission, PermLevel, Setting, SettingData} from './settings.interfaces';
import {LocalStorage} from '../../../utils/LocalStorage';
import {AlertService} from '../../services/alert.service';

declare const bootstrap;

@Component({
    selector   : 'app-settings-panel',
    templateUrl: './settings-panel.component.html',
    styleUrls  : ['./settings-panel.component.scss']
})
export class SettingsPanelComponent implements OnInit, AfterViewInit, OnChanges
{
    @Input() owner: Client;
    @Input() namespace: Socket;

    public lang = LangManager;

    public notStorage = new LocalStorage('notification');
    public settings: Setting[] = [
        {
            title: 'ROOM_SETTINGS_OWNER_ONLY',
            img  : 'grade',
            value: false,
            fn   : this.toggleSetting.bind(this),
            perm : {
                id  : Permission.OnlyOwner,
                set : PermLevel.OnlyOwner,
                view: PermLevel.All
            }
        },
        {
            title: 'ROOM_SETTINGS_LOOP_VIDEO',
            img  : 'loop',
            value: false,
            fn   : this.toggleSetting.bind(this),
            perm : {
                id  : Permission.LoopVideo,
                set : PermLevel.OnlyOwner,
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
            title: 'ROOM_SETTINGS_DISABLE_REQUESTS',
            img  : 'do_not_touch',
            value: false,
            fn   : this.toggleSetting.bind(this),
            perm : {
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

    constructor(private alertService: AlertService) { }

    ngOnInit(): void
    {
        this.listenOnEvents();
    }

    ngAfterViewInit(): void
    {
        this.fetchTooltips();
    }

    ngOnChanges(changes: SimpleChanges): void
    {
        if (changes.isSettingsOpen)
        {
            if (changes.isSettingsOpen.currentValue) this.toolTips.forEach((t) => t.disable());
            else this.toolTips.forEach((t) => t.enable());
        }
    }

    // PermissionChecker for visibility of settings
    public isSettingVisible(setting: Setting): boolean
    {
        switch (setting.perm?.view)
        {
            case PermLevel.OnlyUser:
                return this.namespace.id !== this.owner.socketId;
            case PermLevel.OnlyOwner:
                return this.namespace.id === this.owner.socketId;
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
                if (this.namespace.id !== this.owner.socketId) return this.missingPermissionAlert(setting.title);
                this.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
                break;
            case PermLevel.OnlyUser:
                if (this.namespace.id === this.owner.socketId) return this.missingPermissionAlert(setting.title);
                this.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
                break;
            case PermLevel.All:
            default:
                this.namespace.emit(EVENTS.SETTING.CLIENT_HAS_CHANGED, payload);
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
        setTimeout(() =>
        {
            this.ownerRequestTimer = false;
        }, 10 * 1000);

        if (this.namespace.id === this.owner.socketId) return;
        this.namespace.emit(EVENTS.ROOM.CLIENT_REQUESTS_OWNER);
    }

    // Method to fetch all existent tooltips
    private fetchTooltips(): void
    {
        const toolTipTrigger = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        this.toolTips = toolTipTrigger.map((el) => new bootstrap.Tooltip(el));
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

    // EventListener for incoming events regarding settings
    private listenOnEvents(): void
    {
        this.namespace.on(EVENTS.SETTING.INITIALIZED_SETTINGS, (payload: SettingData[]) =>
        {
            for (const setting of payload)
            {
                this.settings.find((s: Setting) => s.perm?.id === setting.id).value = setting.value;
            }
        });

        this.namespace.on(EVENTS.SETTING.CLIENT_HAS_CHANGED, (payload: SettingData) =>
        {
            const setting = this.settings.find((s: Setting) => s.perm?.id === payload.id);
            if (setting) setting.value = payload.value;
        });
    }
}
