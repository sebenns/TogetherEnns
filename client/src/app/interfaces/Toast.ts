export class Toast
{
    public alert: Alert;
    public msg: string;
    public title: string;
    public timeOut?: any;

    constructor(alert: Alert, title: string, msg: string)
    {
        this.alert = alert;
        this.title = title;
        this.msg = msg;
    }

    public isEqual(toast: Toast)
    {
        return this.msg === toast.msg &&
            this.title === toast.title &&
            this.alert.type === toast.alert.type;
    }
}

export class Alert
{
    public image: string;
    public type: AlertType;

    constructor(type: AlertType, image: string)
    {
        this.type = type;
        this.image = image;
    }
}

export enum AlertType
{
    error   = 'error',
    success = 'success',
    info    = 'info',
    warning = 'warning'
}
