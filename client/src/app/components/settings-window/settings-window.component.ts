import {AfterViewInit, Component, ElementRef, ViewChild} from '@angular/core';
import {LangManager, Languages} from '../../../utils/LangManager';
import {LocalStorage} from '../../../utils/LocalStorage';
import {SelectBoxOptionMap} from '../../ui-components/select-box/select-box.component';
import {SpecialChar, Utils} from '../../../utils/Utils';
import {RoomService} from '../../services/room.service';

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

    public nickname: string;
    public isNicknameSaved = false;

    private langStorage = new LocalStorage<string>('language');
    private nickStorage = new LocalStorage<string>('nickname');

    private modalElement: HTMLElement;

    constructor(private roomService: RoomService) { }

    public ngAfterViewInit(): void
    {
        this.modalElement = document.getElementById('settings-modal');
        this.modalElement.addEventListener('show.bs.modal', () =>
        {
            this.isNicknameSaved = false;
            this.nickname = this.nickStorage.getItems() ?? this.roomService.getCurrentClient()?.name;
        });
    }

    // Event for changing the language
    public onChangeLanguage($event: Languages): void
    {
        this.lang.setLanguage($event);
        this.langStorage.setItems($event);
    }

    // Handles nickname input and emits an event to the server
    public onChangeNickname(): void
    {
        if (this.nickname === this.nickStorage.getItems()) return;

        if (this.nickname === '')
        {
            this.nickname = this.nickStorage.getItems() ?? this.roomService.getCurrentClient().name;
            return;
        }

        this.nickname.slice(0, 24);
        this.nickname = Utils.replaceSpecialChars(this.nickname, SpecialChar.all);

        this.nickStorage.setItems(this.nickname);
        this.roomService.updateNickname(this.nickname);
        this.isNicknameSaved = true;
    }

    // Responses for nickname change
    public getNickResponse(): string
    {
        if (this.nickname === '')
        {
            return 'SETTINGS_MODAL_OPTION_NICKNAME_ERR';
        }

        if (this.isNicknameSaved)
        {
            return 'SETTINGS_MODAL_OPTION_NICKNAME_SAVED';
        }

        if (this.nickname === this.nickStorage.getItems())
        {
            return 'SETTINGS_MODAL_OPTION_NICKNAME_SAME';
        }

        return 'SETTINGS_MODAL_OPTION_NICKNAME_LABEL';
    }

    // Hides the modal window
    public hideModalWindow(): void
    {
        const modal = bootstrap.Modal.getInstance(this.modalElement);
        modal.hide();
    }
}
