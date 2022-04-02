import {Component} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {AnimationItem} from 'lottie-web';
import {LangManager, Languages} from '../../../utils/LangManager';
import {LocalStorage} from '../../../utils/LocalStorage';
import {AlertService} from '../../services/alert.service';

@Component({
    selector   : 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls  : ['./navbar.component.scss']
})
export class NavbarComponent
{
    public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};
    public playItem: AnimationItem;

    public lang = LangManager;
    public availLang = Object.values(Languages);
    private langStorage = new LocalStorage('language');

    constructor(private alertService: AlertService) { }

    // EventHandler for changing the language
    public changeLanguage(langCode: Languages): void
    {
        this.langStorage.setItems(langCode);
        this.lang.setLanguage(langCode);
    }

    // Copy current web address to clipboard with navigator.clipboard
    public onCopyAddress(): void
    {
        navigator.clipboard.writeText(window.location.href)
            .then(() =>
            {
                this.alertService.simple = true;
                this.alertService.success(
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_SUCCESS_TITLE'),
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_SUCCESS_MSG'),
                    5);
                this.alertService.simple = false;
            })
            .catch(() =>
            {
                this.alertService.simple = true;
                this.alertService.error(
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_ERROR_TITLE'),
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_ERROR_MSG'),
                    5);
                this.alertService.simple = false;
            });
    }
}
