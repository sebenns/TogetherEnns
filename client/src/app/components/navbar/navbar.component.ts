import {Component, HostListener} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {AnimationItem} from 'lottie-web';
import {LangManager} from '../../../utils/LangManager';
import {AlertService} from '../../services/alert.service';

declare const bootstrap;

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

    constructor(private alertService: AlertService) { }

    @HostListener('window:keydown.Control.h', ['$event'])
    public onKeyDown(e)
    {
        e.preventDefault();
        this.onOpenHelpModal();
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
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_SUCCESS_MESSAGE'),
                    2);
                this.alertService.simple = false;
            })
            .catch(() =>
            {
                this.alertService.simple = true;
                this.alertService.error(
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_ERROR_TITLE'),
                    this.lang.get('NAVBAR_BTN_CLIPBOARD_ERROR_MESSAGE'),
                    2);
                this.alertService.simple = false;
            });
    }

    // Open help-modal
    public onOpenHelpModal(): void
    {
        const helpModalElement = document.getElementById('help-modal');
        let modalInstance = bootstrap.Modal.getInstance(helpModalElement);
        if (!modalInstance) modalInstance = new bootstrap.Modal(helpModalElement);
        modalInstance.toggle();
    }
}
