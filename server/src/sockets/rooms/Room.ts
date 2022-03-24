import {Client, ClientData} from '../clients/Client';
import {io, sessionMiddleware, sessionWrapper} from '../../app';
import {Namespace} from 'socket.io';
import {EventInitializer} from '../EventInitializer';
import {Permission, Setting} from '../settings/Setting';
import {VideoHandler} from '../videos/VideoHandler';

export class Room
{
    public readonly id: string;
    public owner: Client;
    public namespace: Namespace;

    public clients: Client[] = [];
    public settings: Setting[] = [
        new Setting(Permission.OnlyOwner, false),
        new Setting(Permission.BlockRequestOwner, false),
        new Setting(Permission.LoopVideo, false),
        new Setting(Permission.AutoPilot, false),
        new Setting(Permission.ShufflePlaylist, false),
        new Setting(Permission.LoopPlaylist, false)
    ];
    public videoManager: VideoHandler = new VideoHandler();

    constructor(id: string, owner: Client)
    {
        this.id = id;
        this.owner = owner;
        this.namespace = io.of(this.id);

        this.initListener();
    }

    // Change owner of this room by providing a new one
    public changeOwner(newOwner: Client): Client
    {
        this.owner = newOwner;
        return this.owner;
    }

    // Change settings of this room by providing a new settings object
    public changeSetting(setting: Setting): Setting
    {
        this.settings.find((s: Setting) => s.id === setting.id)?.setPermission(setting.value);
        return setting
    }

    // Returns the current setting value for provided permission id
    public checkSetting(id: Permission): boolean
    {
        return this.settings.find((s: Setting) => s.id === id).value;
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

    // Initialize socket listener & emitter
    private initListener(): void
    {
        const initializer: EventInitializer = new EventInitializer(this);

        this.namespace.use(sessionWrapper(sessionMiddleware));
        this.namespace.on('connection', (socket) => initializer.mount(socket));
    }
}
