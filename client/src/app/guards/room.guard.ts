import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import {RoomRequestData, RoomService} from '../services/room.service';
import {Utils} from '../../utils/Utils';
import {LocalStorage} from '../../utils/LocalStorage';

@Injectable({
    providedIn: 'root'
})
export class RoomGuard implements CanActivate
{
    private nickStorage = new LocalStorage<string>('nickname');

    constructor(private roomService: RoomService, private router: Router) {}

    // Creates a server side room with provided id, fails if received id is not equal to passed id
    async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean>
    {
        const nickname: string = this.nickStorage.getItems() ?? Utils.generatedUName();
        const roomId: string = route.paramMap.get('id')?.toLowerCase();
        const roomData: RoomRequestData = {id: roomId, owner: {name: nickname}};

        const receivedId: string = await this.roomService.createRoom(roomData) as string;
        if (receivedId !== roomId) this.router.navigate(['']);
        return receivedId === roomId;
    }
}
