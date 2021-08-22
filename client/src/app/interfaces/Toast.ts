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

    public isEqual(toast: Toast): boolean
    {
        return this.msg === toast.msg &&
            this.title === toast.title &&
            this.alert.type === toast.alert.type;
    }
}

export type DialogCallbacks =
    {
        success: {
            fn: () => void;
            title: string;
        };
        error: {
            fn: () => void;
            title: string;
        };
    };

export class DialogToast extends Toast
{
    public success: { fn: () => void; title: string };
    public error: { fn: () => void; title: string };

    constructor(alert: Alert, title: string, msg: string, callbacks: DialogCallbacks)
    {
        super(alert, title, msg);
        this.success = callbacks.success;
        this.error = callbacks.error;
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
    warning = 'warning',
    dialog  = 'dialog',
}
