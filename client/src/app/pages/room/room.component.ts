import {Component, OnDestroy, OnInit} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';
import {ActivatedRoute, Router} from '@angular/router';
import {Client} from '../../interfaces/Client';
import {io, Socket} from 'socket.io-client';
import {AlertService} from '../../services/alert.service';
import {ClientData, RoomEvent} from './room.interfaces';
import {EVENTS} from '../../app.events';
import {DialogCallbacks} from '../../interfaces/Toast';
import {Title} from '@angular/platform-browser';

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

    private readonly oldTitle: string;

    constructor(private route: ActivatedRoute, private router: Router, private alertService: AlertService,
                private titleService: Title)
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
            this.namespace = io(`/${roomId}`);
            this.listenOnEvents();
            this.titleService.setTitle(`Together in ${roomId}`);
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
        this.titleService.setTitle(this.oldTitle);
    }

    // EventHandler for an OwnerChangeEvent
    public onOwnerChangeEvent(owner: Client): void
    {
        this.owner = owner;
        this.alertService.info(
            this.lang.get('ROOM_OWNER_HAS_CHANGED_TITLE'),
            this.lang.get('ROOM_OWNER_HAS_CHANGED_MESSAGE', this.owner.name),
            5
        );
    }

    // EventListener for this component
    private listenOnEvents(): void
    {
        this.namespace.on(EVENTS.ROOM.CLIENT_JOINED_ROOM, this.handleClientChange.bind(this));
        this.namespace.on(EVENTS.ROOM.CLIENT_LEFT_ROOM, this.handleClientChange.bind(this));
        this.namespace.on(EVENTS.ROOM.CLIENT_REQUESTS_OWNER, this.handleRequestOwner.bind(this));
        this.namespace.on(EVENTS.ROOM.CLIENT_GRANTS_OWNER, this.handleGrantOwner.bind(this));
        this.namespace.on(EVENTS.ROOM.CLIENT_REFUSES_REQUEST, this.handleRefusesRequest.bind(this));
        this.namespace.on('disconnect', this.handleDisconnected.bind(this));
    }

    // EventHandler for clientChanges during RoomEvents
    private handleClientChange(payload: RoomEvent): void
    {
        this.setClientList(payload.clientList);
        this.owner = new Client(payload.owner?.name).setSocket(payload.owner?.socketId);
    }

    // EventHandler for requesting owner
    private handleRequestOwner(payload: RoomEvent): void
    {
        const clientData = payload.client;
        if (!clientData) return;

        const callbacks: DialogCallbacks = {
            success: {
                title: this.lang.get('ROOM_OWNER_DIALOG_REQUEST_ACCEPT'),
                fn   : () => this.namespace.emit(EVENTS.ROOM.CLIENT_GRANTS_OWNER, clientData),
            },
            error  : {
                title: this.lang.get('ROOM_OWNER_DIALOG_REQUEST_DECLINE'),
                fn   : () => this.namespace.emit(EVENTS.ROOM.CLIENT_REFUSES_REQUEST, clientData)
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
        clientList.forEach((c) => clients.push(new Client(c.name).setSocket(c.socketId)));
        this.clientList = clients;
    }
}
