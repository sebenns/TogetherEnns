import {Client} from '../clients/Client';
import {listener, middleware} from './listener';
import {io} from '../../start';
import {Namespace, Socket} from 'socket.io';

export interface RoomSettings
{
    [key: string]: boolean
}

export class Room
{
    public readonly id: string;
    public name: string;
    public owner: Client;

    public namespace: Namespace;
    public clients: Client[] = [];
    public settings: RoomSettings = {};

    constructor(id: string, name: string, owner: Client)
    {
        this.id = id;
        this.name = name;
        this.owner = owner;
        this.listen();
    }

    // Initialize socket listener & emitter
    public listen(): void
    {
        this.namespace = io.of(this.id);
        this.namespace.use(middleware);

        this.namespace.on('connection', (socket: Socket) =>
        {
            listener(socket, this);
        });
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
            if (socketId && sessionId) return c.socket === socketId && c.id === sessionId;
            if (socketId) return c.socket === socketId;
            if (sessionId) return c.id === sessionId;
        });
    }
}
