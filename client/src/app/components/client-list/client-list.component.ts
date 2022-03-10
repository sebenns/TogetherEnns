import {Component, OnInit} from '@angular/core';
import {RoomService} from '../../services/room.service';
import {Client} from '../../interfaces/Client';

@Component({
    selector   : 'app-client-list',
    templateUrl: './client-list.component.html',
    styleUrls  : ['./client-list.component.scss']
})
export class ClientListComponent implements OnInit
{

    public clientList: Client[] = [];
    public owner: Client = new Client(null);
    public self: Client = new Client(null);

    constructor(private room: RoomService) {}

    public ngOnInit(): void
    {
        this.room.clientsChange.subscribe((clientList: Client[]) =>
        {
            this.clientList = clientList;
            this.clientList.sort(this.sortByOwner.bind(this));
        });
        this.room.ownerChange.subscribe((owner: Client) =>
        {
            this.owner = owner;
            this.clientList.sort(this.sortByOwner.bind(this));
        });
    }

    // Sort function to sort an existent owner on top of the list.
    private sortByOwner(a: Client, b: Client): number
    {
        return a.socketId === this.owner?.socketId ? -1 : b.socketId === this.owner?.socketId ? 1 : 0;
    }
}
