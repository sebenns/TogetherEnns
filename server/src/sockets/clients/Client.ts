export class Client
{
    public readonly id: string;
    public name: string;
    public socket: string;

    constructor(id: string)
    {
        this.id = id;
    }

    public setName(name: string): this
    {
        this.name = name;
        return this;
    }

    public setSocket(socket: string): this
    {
        this.socket = socket;
        return this;
    }
}
