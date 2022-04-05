import {Socket} from 'socket.io';
import {SpecialChar, Utils} from '../../utils/Utils';

export interface ClientData
{
    name: string;
    socketId: string;
    data: ClientInformation;
}

export interface ClientInformation
{
    ready: boolean;
}

export class Client
{
    public id: string;
    public name: string;
    public data: ClientInformation;
    public socket: Socket;

    constructor(id: string)
    {
        this.id = id;
        this.data = {} as ClientInformation;
    }

    // Sets a name for the client returning current object
    public setName(name: string): this
    {
        this.name = Utils.replaceSpecialChars(name, SpecialChar.html);
        return this;
    }

    // Sets the socket for the client returning current object
    public setSocket(socket: Socket): this
    {
        this.socket = socket;
        return this;
    }

    // Returns simplified client data for current object
    public getClientData(): ClientData
    {
        return {name: this.name, socketId: this.socket?.id, data: this.data};
    }
}
