import {Component, OnDestroy, OnInit} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {ActivatedRoute, Router} from '@angular/router';
import {Client} from '../../interfaces/Client';
import {io, Socket} from 'socket.io-client';
import {AlertService} from '../../services/alert.service';
import {AnimationOptions} from 'ngx-lottie';
import {AnimationItem} from 'lottie-web';
import {ClientData, RoomEvent} from './room.interfaces';
import {EVENTS} from '../../app.events';

@Component({
    selector   : 'app-room',
    templateUrl: './room.component.html',
    styleUrls  : ['./room.component.scss']
})
export class RoomComponent implements OnInit, OnDestroy
{
    public lang = LangManager;

    public namespace: Socket;
    public owner: Client = new Client(null);
    public clientList: Client[] = [];

    public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};
    public playItem: AnimationItem;

    public isSettingsOpen = false;

    constructor(private route: ActivatedRoute, private router: Router, private alertService: AlertService)
    {
    }

    public ngOnInit(): void
    {
        const handleError = (error: Error) =>
        {
            this.alertService.error(
                this.lang.get('ERROR_IN_SOCKET_CONNECTION_TITLE'),
                this.lang.get('ERROR_IN_SOCKET_CONNECTION_MESSAGE'),
                10
            );
            this.router.navigate(['']);
            console.error(error);
        };

        try
        {
            const roomId: string = this.route.snapshot.paramMap.get('id');
            this.namespace = io(`/${roomId}`);
            this.listenOnEvents();
        }
        catch (e)
        {
            handleError(e);
        }

        this.namespace.on('connect_error', (e) =>
        {
            handleError(e);
        });
    }

    public ngOnDestroy(): void
    {
        if (this.namespace) this.namespace.disconnect();
    }

    // EventHandler for an OwnerChangeEvent
    public onOwnerChangeEvent(owner: Client): void
    {
        this.owner = owner;
        this.alertService.info(
            this.lang.get('ROOM_OWNER_HAS_CHANGED_TITLE'),
            this.lang.get('ROOM_OWNER_HAS_CHANGED_MESSAGE'),
            10
        );
    }

    // EventListener for this component
    private listenOnEvents(): void
    {
        this.namespace.on(EVENTS.ROOM.CLIENT_JOINED_ROOM, (payload: RoomEvent) =>
        {
            this.setClientList(payload.clientList);
            this.owner = new Client(payload.owner?.name).setSocket(payload.owner?.socketId);
        });

        this.namespace.on(EVENTS.ROOM.CLIENT_LEFT_ROOM, (payload: RoomEvent) =>
        {
            this.setClientList(payload.clientList);
            this.owner = new Client(payload.owner?.name).setSocket(payload.owner?.socketId);
        });
    }

    // Generates a clientList of type Client from ClientData and sets it into attribute of this component
    private setClientList(clientList: ClientData[]): void
    {
        const clients: Client[] = [];
        clientList.forEach((c) => clients.push(new Client(c.name).setSocket(c.socketId)));
        this.clientList = clients;
    }
}
