import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {LangManager} from '../../../utils/LangManager';
import {RoomService} from '../../services/room.service';
import {Client} from '../../interfaces/Client';
import {EVENTS} from '../../app.events';
import {ClientData, RoomEvent} from '../../pages/room/room.interfaces';
import {LocalStorage} from '../../../utils/LocalStorage';
import {SpecialChar, Util} from '../../../utils/Utils';
import {Subscription} from 'rxjs';

declare const bootstrap;

@Component({
    selector   : 'app-client-settings',
    templateUrl: './client-join-window.component.html',
    styleUrls  : ['./client-join-window.component.scss']
})
export class ClientJoinWindowComponent implements OnInit, AfterViewInit, OnDestroy
{
    public lang = LangManager;
    public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};

    public nickname = '';
    private nickStorage = new LocalStorage('nickname');

    private modalElement: HTMLElement;
    private clientListSubscription: Subscription;

    constructor(private room: RoomService) { }

    public ngOnInit(): void
    {
        this.clientListSubscription = this.room.clientsChange.subscribe((clientList: Client[]) =>
        {
            const self: Client = clientList.find((c: Client) => c.socketId === this.room.namespace.id);
            if (this.nickname === '') this.nickname = self.name;
        });

        this.listenOnEvents();
    }

    public ngOnDestroy()
    {
        this.clientListSubscription.unsubscribe();
    }

    public ngAfterViewInit(): void
    {
        this.modalElement = document.getElementById('client-settings-modal');
    }

    // Handles nickname input and emits an event to the server
    public onChangeNickname(): void
    {
        if (this.nickname === '') return;

        this.nickname.slice(0, 24);
        this.nickname = Util.replaceSpecialChars(this.nickname, SpecialChar.all);
        this.nickStorage.setItems(this.nickname);

        const payload: RoomEvent = {client: {name: this.nickname, data: null, socketId: this.room.namespace.id}};
        this.room.namespace.emit(EVENTS.CLIENT.CLIENT_CHANGED_NAME, payload);
        this.hideModalWindow();
    }

    // Hides the modal window
    public hideModalWindow(): void
    {
        const modal = bootstrap.Modal.getInstance(this.modalElement);
        modal.hide();
    }

    // Easter egg responses for nickname change
    public getEasterEggNickResponse(): string
    {
        switch (this.nickname?.toLowerCase())
        {
            case '':
                return 'CLIENT_SETTINGS_NICKNAME_ERR';
            case 'sebb':
                return 'CLIENT_SETTINGS_NICKNAME_SEBB';
            case 'yusako':
                return 'CLIENT_SETTINGS_NICKNAME_YUSAKO';
            case 'gramma':
                return 'CLIENT_SETTINGS_NICKNAME_GRAMMA';
            case 'togetherenns':
                return 'CLIENT_SETTINGS_NICKNAME_TOGETHERENNS';
            case 'synox':
                return 'CLIENT_SETTINGS_NICKNAME_SYNOX';
            default:
                return 'CLIENT_SETTINGS_NICKNAME_LABEL';
        }
    }

    // Listener for client settings events
    private listenOnEvents(): void
    {
        this.room.namespace.on(EVENTS.CLIENT.CLIENT_CHANGED_NAME, this.handleChangedNickname.bind(this));
    }

    // Changes the current nickname received by event
    private handleChangedNickname(payload: RoomEvent): void
    {
        const clientData: ClientData = payload.client;
        const client: Client = this.room.clients.find((c: Client) => c.socketId === clientData.socketId);
        client?.setName(clientData.name);
        this.room.clientsChange.next(this.room.clients);
    }
}
