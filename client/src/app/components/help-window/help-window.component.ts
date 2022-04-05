import {AfterViewInit, Component, ElementRef, HostListener, ViewChild} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';

declare const bootstrap;

@Component({
    selector   : 'app-help-window',
    templateUrl: './help-window.component.html',
    styleUrls  : ['./help-window.component.scss']
})
export class HelpWindowComponent implements AfterViewInit
{
    @ViewChild('helpModal') helpModal: ElementRef;

    public lang = LangManager;

    public currentContext = 0;
    public tabs: string[] = ['HELP_MODAL_TAB_ABOUT', 'HELP_MODAL_TAB_SETTINGS', 'HELP_MODAL_TAB_HOTKEYS'];

    public settingsMap: { icon: string; description: string }[] = [
        {icon: 'playlist_play', description: 'HELP_MODAL_TAB_SETTING_PLAYLIST'},
        {icon: 'record_voice_over', description: 'HELP_MODAL_TAB_SETTING_HOST'},
        {icon: 'play_arrow', description: 'HELP_MODAL_TAB_SETTING_AUTOPLAY'},
        {icon: 'repeat', description: 'HELP_MODAL_TAB_SETTING_LOOP'},
        {icon: 'shuffle', description: 'HELP_MODAL_TAB_SETTING_SHUFFLE'},
        {icon: 'ondemand_video', description: 'HELP_MODAL_TAB_SETTING_SYNC'},
        {icon: 'flag', description: 'HELP_MODAL_TAB_SETTING_REQUESTS'},
        {icon: 'back_hand', description: 'HELP_MODAL_TAB_SETTING_BLOCK_REQUESTS'},
        {icon: 'notifications', description: 'HELP_MODAL_TAB_SETTING_NOTIFICATIONS'}
    ];
    public keysMap: { keys: string[]; description: string }[] = [
        {keys: ['CTRL', 'H'], description: 'HELP_MODAL_TAB_HOTKEYS_HELP'},
        {keys: ['CTRL', 'S'], description: 'HELP_MODAL_TAB_HOTKEYS_SETTINGS'},
        {keys: ['CTRL', 'P'], description: 'HELP_MODAL_TAB_HOTKEYS_PLAYLIST'},
        {keys: ['CTRL', 'E'], description: 'HELP_MODAL_TAB_HOTKEYS_VIEWER'},
        {keys: ['ALT', '1 - 3'], description: 'HELP_MODAL_TAB_HOTKEYS_CONTROL_PANEL'},
        {keys: ['CTRL', '\u1433'], description: 'HELP_MODAL_TAB_HOTKEYS_VIDEO_WIDGET_RIGHT'},
        {keys: ['CTRL', '\u1438'], description: 'HELP_MODAL_TAB_HOTKEYS_VIDEO_WIDGET_LEFT'},
        {keys: ['CTRL', 'SPACE'], description: 'HELP_MODAL_TAB_HOTKEYS_VIDEO_WIDGET_PLAY'},
    ];
    private modalElement: HTMLElement;

    constructor() { }

    @HostListener('window:keydown.Tab', ['$event'])
    public onKeyDown(e)
    {
        if (!this.helpModal.nativeElement?.classList.contains('show')) return;
        e.preventDefault();
        if (this.currentContext < this.tabs.length - 1) this.currentContext++;
        else this.currentContext = 0;
    }

    public ngAfterViewInit(): void
    {
        this.modalElement = document.getElementById('help-modal');
    }

    // Hides the modal window
    public hideModalWindow(): void
    {
        const modal = bootstrap.Modal.getInstance(this.modalElement);
        modal.hide();
    }
}
