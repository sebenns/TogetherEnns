import {Component} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {AnimationItem} from 'lottie-web';
import {RoomService} from '../../../services/room/room.service';
import {LangManager} from '../../../utils/LangManager';

@Component({
  selector   : 'app-home',
  templateUrl: './home.component.html',
  styleUrls  : ['./home.component.scss']
})
export class HomeComponent
{
  public lang = LangManager;
  public playAnim: AnimationOptions = {
    path: '/assets/animations/play_button.json'
  };

  private playAnimItem: AnimationItem;

  constructor(private roomService: RoomService) {}

  public playBtnCreated($animationItem: AnimationItem): void
  {
    this.playAnimItem = $animationItem;
    this.playAnimItem.loop = false;
  }

  public createRoom(): void
  {

  }
}
