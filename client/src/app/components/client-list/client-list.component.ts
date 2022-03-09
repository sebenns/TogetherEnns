import {Component, OnDestroy, OnInit} from '@angular/core';
import {RoomService} from '../../services/room.service';
import {Client} from '../../interfaces/Client';
import {io} from 'socket.io-client';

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
        this.room.ownerChange.subscribe((owner: Client) => this.owner = owner);

        console.log(io);
    }

    public ngOnDestroy()
    {
        this.room.clientsChange.unsubscribe();
    }
}
