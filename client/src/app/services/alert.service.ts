import {Injectable} from '@angular/core';
import {Alert, AlertType, DialogCallbacks, DialogToast, Toast} from '../interfaces/Toast';
import {LocalStorage} from '../../utils/LocalStorage';

@Injectable({
    providedIn: 'root'
})
export class AlertService
{
    public toasts: Toast[] = [];
    public simple: boolean;

    private notStorage: LocalStorage = new LocalStorage('notification');

    constructor() { }

    /**
     * Creates an error message with a given string
     *
     * @param {string} title - which should be displayed as an error title
     * @param {string} msg - which should be displayed as an error message
     * @param {number} timeOut - if a message should be closed after certain time | time in s
     * @returns {Toast} toast - currently posted
     */
    error(title: string, msg: string, timeOut: number = 0): Toast
    {
        const error: Alert = new Alert(AlertType.error, 'error');
        const toast: Toast = new Toast(error, title, msg);
        return this.create(toast, timeOut);
    }

    /**
     * Creates a success message with a given string
     *
     * @param {string} title - which should be displayed as a success title
     * @param {string} msg - which should be displayed as a success message
     * @param {number} timeOut - if a message should be closed after certain time | time in s
     * @returns {Toast} toast - currently posted
     */
    success(title: string, msg: string, timeOut: number = 0): Toast
    {
        const success: Alert = new Alert(AlertType.success, 'check_circle');
        const toast: Toast = new Toast(success, title, msg);
        return this.create(toast, timeOut);
    }

    /**
     * Creates an info message with a given string
     *
     * @param {string} title - which should be displayed as an info title
     * @param {string} msg - which should be displayed as an info message
     * @param {number} timeOut - if a message should be closed after certain time | time in s
     * @returns {Toast} toast - currently posted
     */
    info(title: string, msg: string, timeOut: number = 0): Toast
    {
        if (this.notStorage.getItems()) return;

        const info: Alert = new Alert(AlertType.info, 'info');
        const toast: Toast = new Toast(info, title, msg);
        return this.create(toast, timeOut);
    }

    /**
     * Creates a warning message with a given string
     *
     * @param {string} title - which should be displayed as a warning title
     * @param {string} msg - which should be displayed as a warning message
     * @param {number} timeOut - if a message should be closed after certain time | time in s
     * @returns {Toast} toast - currently posted
     */
    warning(title: string, msg: string, timeOut: number = 0): Toast
    {
        const warning: Alert = new Alert(AlertType.warning, 'warning');
        const toast: Toast = new Toast(warning, title, msg);
        return this.create(toast, timeOut);
    }

    /**
     * Creates a dialog message with an accept and decline button
     *
     * @param {string} title - which should be displayed as a dialog title
     * @param {string} msg - which should be displayed as a dialog message
     * @param {DialogCallbacks} callbacks - which will be triggered on decline
     * @param {number} timeOut - if a message should be closed after certain time (error callback)
     * @returns {Toast} toast - currently posted
     */
    dialog(title: string, msg: string, callbacks: DialogCallbacks, timeOut: number = 0): Toast
    {
        const dialog: Alert = new Alert(AlertType.dialog, 'help');
        const toast: Toast = new DialogToast(dialog, title, msg, callbacks);
        return this.create(toast, timeOut);
    }

    /**
     * Creates an alert with prepared alert object and provided timeOut time
     *
     * @param {Toast} toast - prepared alert object, u can customize your own alert
     * @param {number} timeOut - timeOut time in s
     * @returns {Toast} toast - currently created
     */
    create(toast: Toast, timeOut: number): Toast
    {
        // If simple alerts is set to true and first element in alerts does exist
        if (this.simple && this.toasts[0])
        {
            // If first element is equal to newly created, skip it, else reset timeOut
            if (this.toasts[0].isEqual(toast))
            {
                return;
            }
            else
            {
                clearTimeout(this.toasts[0].timeOut);
            }
        }

        if (timeOut > 0)
        {
            this.timeOut(toast, timeOut);
        }

        if (this.simple) this.toasts[0] = toast;
        else this.toasts.push(toast);
        return toast;
    }

    /**
     * Closes an alert and removes it from the alert array
     *
     * @param {Toast} toast - which should be removed from the array | time in s
     */
    close(toast: Toast): void
    {
        const toastPos = this.toasts.indexOf(toast);
        if (toastPos < 0) return;
        clearTimeout(this.toasts[toastPos].timeOut);
        this.toasts.splice(toastPos, 1);
    }

    /**
     * Invokes a close method after a provided number of time
     *
     * @param {Toast} toast which have to been close
     * @param {number} timeOut which have to be in s and determines the time until close
     */
    timeOut(toast: Toast, timeOut: number): void
    {
        toast.timeOut = setTimeout(() =>
        {
            this.close(toast);
            if ((toast as DialogToast)?.error)
                (toast as DialogToast).error.fn();
        }, timeOut * 1000);
    }

    /**
     * Finds and removes a toast from the main storage
     *
     * @param {Toast} toast Toast to find and to remove
     */
    remove(toast: Toast): void
    {
        const toastIndex: number = this.toasts.indexOf(toast);
        if (toastIndex < 0) return;
        this.toasts.splice(toastIndex, 1);
    }
}
