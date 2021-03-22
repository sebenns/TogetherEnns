import {Socket} from 'socket.io';

export class Client
{
    public id: string;
    public name: string;
    public socket: Socket;

    constructor(id: string)
    {
        this.id = id;
    }

    public setName(name: string): this
    {
        this.name = name;
        return this;
    }

    public setSocket(socket: Socket): this
    {
        this.socket = socket;
        return this;
    }
}
