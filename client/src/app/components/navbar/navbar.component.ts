import {Component} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {AnimationItem} from 'lottie-web';
import {LangManager, Languages} from '../../../utils/LangManager';
import {LocalStorage} from '../../../utils/LocalStorage';
import {Util} from '../../../utils/Utils';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {

  public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};
  public playItem: AnimationItem;

  public lang = LangManager;
  public availLang = Object.values(Languages);
  private langStorage = new LocalStorage('language');

  constructor() { }

  // EventHandler for changing the language
  public changeLanguage(langCode: Languages): void
  {
    this.langStorage.setItems(langCode);
    this.lang.setLanguage(langCode);
    setTimeout(() => Util.refreshTooltips(), 500);
  }
}
