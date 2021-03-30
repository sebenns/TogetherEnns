import {Client, ClientData} from '../clients/Client';
import {io, sessionMiddleware, sessionWrapper} from '../../app';
import {Namespace} from 'socket.io';
import {RoomListener} from './RoomListener';

export interface RoomSettings
{
    [key: string]: boolean
}

export class Room
{
    public readonly id: string;
    public owner: Client;

    public namespace: Namespace;
    public listener: RoomListener;

    public clients: Client[] = [];
    public settings: RoomSettings = {};

    constructor(id: string, owner: Client)
    {
        this.id = id;
        this.owner = owner;
        this.initEvents();
    }

    // Initialize socket listener & emitter
    private initEvents(): void
    {
        this.namespace = io.of(this.id);
        this.listener = new RoomListener(this);

        this.namespace.use(sessionWrapper(sessionMiddleware));
        this.namespace.on('connection', (socket) => this.listener.listen(socket));
        this.namespace.on('connect', (socket) => this.listener.connect(socket));
    }

    // Change owner of this room by providing a new one
    public changeOwner(newOwner: Client): Client
    {
        this.owner = newOwner;
        return this.owner;
    }

    // Change settings of this room by providing a new settings object
    public changeSettings(newSettings: RoomSettings): RoomSettings
    {
        this.settings = {...this.settings, ...newSettings};
        return this.settings;
    }

    // Check if provided client is current owner
    public clientIsOwner(client: Client): boolean
    {
        return client.id === this.owner.id;
    }

    // Returns a client containing provided parameters
    public getClientBy(socketId?: string, sessionId?: string): Client
    {
        return this.clients.find((c) =>
        {
            if (socketId && sessionId) return c.socket.id === socketId && c.id === sessionId;
            if (socketId) return c.socket.id === socketId;
            if (sessionId) return c.id === sessionId;
        });
    }

    // Returns a list of clients with clientData
    public getClientList(): ClientData[]
    {
        const clientList: ClientData[] = [];

        for (const client of this.clients)
        {
            clientList.push(client.getClientData());
        }

        return clientList;
    }
}
