import {Component, OnDestroy, OnInit} from '@angular/core';
import {RoomService} from '../../services/room.service';
import {Client} from '../../interfaces/Client';

@Component({
    selector   : 'app-client-list',
    templateUrl: './client-list.component.html',
    styleUrls  : ['./client-list.component.scss']
})
export class ClientListComponent implements OnInit, OnDestroy
{

    public clientList: Client[] = [];
    public owner: Client = new Client(null);
    public self: Client = new Client(null);

    constructor(private room: RoomService) {}

    public ngOnInit(): void
    {
        this.room.clientsChange.subscribe((clientList: Client[]) => this.clientList = clientList);

        // Sort owner to top on every value change of owner
        this.room.ownerChange.subscribe((owner: Client) =>
        {
            this.owner = owner;
            this.clientList.sort((a: Client, b: Client) =>
                a.socketId === owner.socketId ? -1 : b.socketId === owner.socketId ? 1 : 0
            );
        });
    }

    public ngOnDestroy()
    {
        this.room.clientsChange.unsubscribe();
    }
}
