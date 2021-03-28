import {Component, OnInit} from '@angular/core';
import {Room} from '../../interfaces/Room';
import {LangManager} from '../../../utils/LangManager';

@Component({
    selector   : 'app-room',
    templateUrl: './room.component.html',
    styleUrls  : ['./room.component.scss']
})
export class RoomComponent implements OnInit
{
    public lang = LangManager;

    private room: Room;

    public roomVerification: boolean = true;

    constructor() {}

    ngOnInit(): void
    {
    }

}
