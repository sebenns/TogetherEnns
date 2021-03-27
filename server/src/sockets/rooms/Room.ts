import {Client} from '../clients/Client';
import {io} from '../../start';
import {Namespace} from 'socket.io';
import {SpecialChar, Util} from '../../utils/Utils';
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
        this.id = Util.replaceSpecialChars(id,
            SpecialChar.HTML |
            SpecialChar.SharpS |
            SpecialChar.Umlauts |
            SpecialChar.Whitespace);
        this.owner = owner;
        this.initEvents();
    }

    // Initialize socket listener & emitter
    private initEvents(): void
    {
        this.namespace = io.of(this.id);
        this.listener = new RoomListener(this);
        this.namespace.use(this.listener.middleware);
        this.namespace.on('connection', this.listener.listen);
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

    // Returns a list of clients without sessionIds and socket objects
    public getClientList(): Client[]
    {
        const clientList = Util.deepClone(this.clients);
        clientList.map((c) =>
        {
            c.id = null;
            c.socket = null;
        })
        return clientList;
    }
}
