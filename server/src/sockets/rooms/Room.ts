import {Client} from '../clients/Client';

export class Room
{
    public readonly id: string;
    public name: string;
    public owner: Client;

    public clients: Client[] = [];

    constructor(id: string, name: string, owner: Client)
    {
        this.id = id;
        this.name = name;
        this.owner = owner;
        this.clients.push(owner);
    }
}
