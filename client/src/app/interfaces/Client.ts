import {SpecialChar, Utils} from '../../utils/Utils';
import {ClientInformation} from '../pages/room/room.interfaces';

export class Client
{
    public name: string;
    public socketId: string;
    public data: ClientInformation;

    constructor(name: string)
    {
        this.name = name;
        this.data = {} as ClientInformation;
    }

    // Sets a name for the client returning current object
    public setName(name: string): this
    {
        this.name = Utils.replaceSpecialChars(name, SpecialChar.html);
        return this;
    }

    // Sets the socket for the client returning current object
    public setSocket(socketId: string): this
    {
        this.socketId = socketId;
        return this;
    }

    // Sets client information data
    public setData(data: ClientInformation): this
    {
        this.data = data;
        return this;
    }
}
