import {AfterViewInit, Component, ElementRef, HostListener, ViewChild} from '@angular/core';
import {LangManager, Languages} from '../../../utils/LangManager';
import {LocalStorage} from '../../../utils/LocalStorage';
import {SelectBoxOptionMap} from '../../ui-components/select-box/select-box.component';

declare const bootstrap;

@Component({
    selector   : 'app-settings-window',
    templateUrl: './settings-window.component.html',
    styleUrls  : ['./settings-window.component.scss']
})
export class SettingsWindowComponent implements AfterViewInit
{
    @ViewChild('settingsModal') settingsModal: ElementRef;

    public lang = LangManager;
    public langMap: SelectBoxOptionMap<Languages | string>[] = [
        {value: Languages.english, translation: 'SETTINGS_MODAL_OPTION_LANGUAGE_ENGLISH'},
        {value: Languages.german, translation: 'SETTINGS_MODAL_OPTION_LANGUAGE_GERMAN'}
    ];

    public currentContext = 0;
    public tabs = ['SETTINGS_MODAL_TAB_GENERAL', 'SETTINGS_MODAL_TAB_COOKIES'];

    public nickname;
    private langStorage = new LocalStorage('language');
    private modalElement: HTMLElement;

    constructor() { }

    @HostListener('window:keydown.Tab', ['$event'])
    public onKeyDown(e)
    {
        if (!this.settingsModal.nativeElement?.classList.contains('show')) return;
        e.preventDefault();
        if (this.currentContext < this.tabs.length - 1) this.currentContext++;
        else this.currentContext = 0;
    }

    public ngAfterViewInit(): void
    {
        this.modalElement = document.getElementById('settings-modal');
    }

    // Event for changing the language
    public onChangeLanguage($event: Languages): void
    {
        this.lang.setLanguage($event);
        this.langStorage.setItems($event);
    }

    // Hides the modal window
    public hideModalWindow(): void
    {
        const modal = bootstrap.Modal.getInstance(this.modalElement);
        modal.hide();
    }
}
