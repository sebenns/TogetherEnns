import {Component} from '@angular/core';
import {AlertService} from '../../services/alert.service';

@Component({
    selector   : 'app-toasts',
    templateUrl: './toasts.component.html',
    styleUrls  : ['./toasts.component.scss']
})
export class ToastsComponent
{
    constructor(public alertService: AlertService) { }
}
