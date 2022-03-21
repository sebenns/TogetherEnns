import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {ActivatedRoute, Router} from '@angular/router';
import {Client} from '../../interfaces/Client';
import {io} from 'socket.io-client';
import {AlertService} from '../../services/alert.service';
import {ClientData, RoomEvent} from './room.interfaces';
import {EVENTS} from '../../app.events';
import {DialogCallbacks} from '../../interfaces/Toast';
import {Title} from '@angular/platform-browser';
import {RoomService} from '../../services/room.service';

declare const bootstrap;

@Component({
    selector   : 'app-room',
    templateUrl: './room.component.html',
    styleUrls  : ['./room.component.scss']
})
export class RoomComponent implements OnInit, AfterViewInit, OnDestroy
{
    public lang = LangManager;
    public toggleClientList = true;

    private readonly oldTitle: string;

    constructor(private route: ActivatedRoute, private router: Router, private alertService: AlertService,
                private titleService: Title, public roomService: RoomService)
    {
        this.oldTitle = this.titleService.getTitle();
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
            this.roomService.namespace = io(`/${roomId?.toLowerCase()}`);
            this.listenOnEvents();
            this.titleService.setTitle(`Together in ${roomId}`);
        }
        catch (e)
        {
            handleError(e);
        }

        this.roomService.namespace.on('connect_error', (e) =>
        {
            handleError(e);
        });
    }

    public ngAfterViewInit(): void
    {
        const clientSettingsElement = document.getElementById('client-settings-modal');
        const modalInstance = new bootstrap.Modal(clientSettingsElement);
        modalInstance.show();
    }

    public ngOnDestroy(): void
    {
        if (this.roomService.namespace) this.roomService.namespace.disconnect();
        this.titleService.setTitle(this.oldTitle);
    }

    // Shows the playlist canvas
    public onTogglePlaylistCanvas(): void
    {
        const playlistCanvas: HTMLElement = document.getElementById('playlistCanvas');
        let canvasInstance = bootstrap.Offcanvas.getInstance(playlistCanvas);
        if (!canvasInstance) canvasInstance = new bootstrap.Offcanvas(playlistCanvas);
        canvasInstance?.toggle();
    }

    // EventHandler for an OwnerChangeEvent
    public onOwnerChangeEvent(owner: Client): void
    {
        this.roomService.ownerChange.next(owner);
        this.alertService.success(
            this.lang.get('ROOM_OWNER_HAS_CHANGED_TITLE'),
            this.lang.get('ROOM_OWNER_HAS_CHANGED_MESSAGE', this.roomService.owner.name),
            10
        );
    }

    // EventListener for this component
    private listenOnEvents(): void
    {
        this.roomService.namespace.on(EVENTS.ROOM.CLIENT_JOINED_ROOM, this.handleClientMovements.bind(this));
        this.roomService.namespace.on(EVENTS.ROOM.CLIENT_LEFT_ROOM, this.handleClientMovements.bind(this));
        this.roomService.namespace.on(EVENTS.ROOM.CLIENT_LIST_UPDATE, (payload: RoomEvent) => this.setClientList(payload.clientList));
        this.roomService.namespace.on(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, this.handleRequestOwner.bind(this));
        this.roomService.namespace.on(EVENTS.ROOM.CLIENT_GRANTS_OWNER, this.handleGrantOwner.bind(this));
        this.roomService.namespace.on(EVENTS.ROOM.CLIENT_REFUSES_REQUEST, this.handleRefusesRequest.bind(this));
        this.roomService.namespace.on(EVENTS.RATE_LIMIT.EXCEEDED, this.handleRateLimited.bind(this));
        this.roomService.namespace.on('disconnect', this.handleDisconnected.bind(this));
    }

    // EventHandler for clientMovements during RoomEvents
    private handleClientMovements(payload: RoomEvent): void
    {
        this.setClientList(payload.clientList);
        this.roomService.ownerChange.next(new Client(payload.owner?.name).setSocket(payload.owner?.socketId));
    }

    // EventHandler for requesting owner
    private handleRequestOwner(payload: RoomEvent): void
    {
        const clientData = payload.client;
        if (!clientData) return;

        const callbacks: DialogCallbacks = {
            success: {
                title: this.lang.get('ROOM_OWNER_DIALOG_REQUEST_ACCEPT'),
                fn   : () => this.roomService.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, clientData),
            },
            error  : {
                title: this.lang.get('ROOM_OWNER_DIALOG_REQUEST_DECLINE'),
                fn   : () => this.roomService.namespace.emit(EVENTS.ROOM.CLIENT_REFUSES_REQUEST, clientData)
            },
        };

        this.alertService.dialog(
            this.lang.get('ROOM_OWNER_DIALOG_REQUEST_TITLE', clientData.name),
            this.lang.get('ROOM_OWNER_DIALOG_REQUEST_MESSAGE', clientData.name, clientData.name),
            callbacks, 15
        );
    }

    // EventHandler for granting owner rights
    private handleGrantOwner(payload: RoomEvent): void
    {
        if (!payload?.clientList || !payload?.owner) return;
        const newOwner: Client = new Client(payload.owner?.name).setSocket(payload.owner?.socketId);
        this.onOwnerChangeEvent(newOwner);
        this.setClientList(payload.clientList);
    }

    // EventHandler for refusing owner requests
    private handleRefusesRequest(): void
    {
        this.alertService.error(
            this.lang.get('ROOM_OWNER_REFUSES_REQUEST_TITLE'),
            this.lang.get('ROOM_OWNER_REFUSES_REQUEST_MESSAGE'),
            10
        );
    }

    // EventHandler for disconnected event
    private handleDisconnected(): void
    {
        this.alertService.error(
            this.lang.get('ERROR_SOCKET_DISCONNECTED_TITLE'),
            this.lang.get('ERROR_SOCKET_DISCONNECTED_MESSAGE'),
            10
        );
        this.router.navigate(['']);
    }

    // Generates a clientList of type Client from ClientData and sets it into attribute of this component
    private setClientList(clientList: ClientData[]): void
    {
        const clients: Client[] = [];
        clientList.forEach((c) => clients.push(new Client(c.name).setSocket(c.socketId).setData(c.data)));
        this.roomService.clientsChange.next(clients);
    }

    // Handles rate limitations in the room
    private handleRateLimited(response: { retry: number }): void
    {
        this.alertService.simple = true;
        console.error(`You have been rate limited for ${response.retry} ms.`);
        this.alertService.error(
            this.lang.get('ERROR_RATE_LIMIT_EXCEEDED_TITLE'),
            this.lang.get('ERROR_RATE_LIMIT_EXCEEDED_MESSAGE', Math.ceil(response.retry / 1000)),
            10
        );
        this.alertService.simple = false;
    }
}
