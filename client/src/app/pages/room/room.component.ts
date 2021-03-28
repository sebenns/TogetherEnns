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

    public roomVerification = true;

    private room: Room;


    constructor() {}

    ngOnInit(): void
    {
    }

}
