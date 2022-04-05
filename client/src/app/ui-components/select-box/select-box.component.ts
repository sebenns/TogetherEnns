import {
    Component,
    ElementRef,
    EventEmitter,
    HostListener,
    Input,
    OnChanges,
    Output,
    SimpleChanges
} from '@angular/core';
import {LangManager} from '../../../utils/LangManager';

export interface SelectBoxOptionMap<T>
{
    value: T;
    translation: string;
}

@Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector   : 'ui-select-box',
    templateUrl: './select-box.component.html',
    styleUrls  : ['./select-box.component.scss']
})
export class SelectBoxComponent<T> implements OnChanges
{
    @Input() selectedValue: T;
    @Input() optionMap: SelectBoxOptionMap<T>[];
    @Output() selectedValueEvent: EventEmitter<T> = new EventEmitter<T>();

    public isSelectBoxOpen = false;
    public currentSelectedOption: SelectBoxOptionMap<T>;
    public lang = LangManager;

    constructor(private ref: ElementRef) { }

    @HostListener('document:click', ['$event'])
    public onClick($event): void
    {
        if (!this.ref.nativeElement.contains($event.target))
        {
            this.isSelectBoxOpen = false;
        }
    }

    ngOnChanges(changes: SimpleChanges)
    {
        if (changes.selectedValue)
        {
            this.currentSelectedOption = this.optionMap.find((o: SelectBoxOptionMap<T>) => o.value === this.selectedValue);
        }
    }
}
