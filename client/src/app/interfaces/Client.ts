import {Socket} from 'ngx-socket-io';
import {SpecialChar, Util} from '../../utils/Utils';

export class Client
{
    public name: string;
    public socket: Socket;

    constructor(name: string)
    {
        this.name = name;
    }

    // Sets a name for the client returning current object
    public setName(name: string): this
    {
        this.name = Util.replaceSpecialChars(name, SpecialChar.html);
        return this;
    }

    // Sets the socket for the client returning current object
    public setSocket(socket: Socket): this
    {
        this.socket = socket;
        return this;
    }
}
