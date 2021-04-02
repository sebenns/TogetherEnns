import {Component, OnInit} from '@angular/core';
import {AlertService} from '../../services/alert.service';
import {AlertType, DialogToast, Toast} from '../../interfaces/Toast';

@Component({
    selector   : 'app-toasts',
    templateUrl: './toasts.component.html',
    styleUrls  : ['./toasts.component.scss']
})
export class ToastsComponent implements OnInit
{
    public alertType = AlertType;
    public toasts: Toast[] | DialogToast[];

    constructor(public alertService: AlertService) { }

    ngOnInit()
    {
        this.toasts = this.alertService.toasts;
    }
}
