import {Component, OnDestroy, OnInit} from '@angular/core';
import {RoomService} from '../../services/room.service';
import {Client} from '../../interfaces/Client';
import {Subscription} from 'rxjs';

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

    private clientListSubscription: Subscription;
    private ownerSubscription: Subscription;

    constructor(private roomService: RoomService) {}

    public ngOnInit(): void
    {
        this.clientListSubscription = this.roomService.clientsChange.subscribe((clientList: Client[]) =>
        {
            this.clientList = clientList;
            this.clientList.sort(this.sortByOwner.bind(this));
        });
        this.ownerSubscription = this.roomService.ownerChange.subscribe((owner: Client) =>
        {
            this.owner = owner;
            this.clientList.sort(this.sortByOwner.bind(this));
        });
    }

    public ngOnDestroy()
    {
        this.clientListSubscription.unsubscribe();
        this.ownerSubscription.unsubscribe();
    }

    // Sort function to sort an existent owner on top of the list.
    private sortByOwner(a: Client, b: Client): number
    {
        return a.socketId === this.owner?.socketId ? -1 : b.socketId === this.owner?.socketId ? 1 : 0;
    }
}
