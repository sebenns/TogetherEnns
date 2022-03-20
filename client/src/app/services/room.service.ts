import {Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {AlertService} from './alert.service';
import {LangManager} from '../../utils/LangManager';
import {Client} from '../interfaces/Client';
import {Socket} from 'socket.io-client';
import {Permission, Setting} from '../components/settings-panel/settings.interfaces';
import {Subject} from 'rxjs';

declare const YT;

export type RoomRequestData = {
    id: string;
    owner: { name: string };
};

@Injectable({
    providedIn: 'root'
})
export class RoomService
{
    public owner: Client = new Client(null);
    public clients: Client[] = [];
    public settings: Setting[] = [];

    public ownerChange: Subject<Client> = new Subject<Client>();
    public clientsChange: Subject<Client[]> = new Subject<Client[]>();
    public settingsChange: Subject<Setting[]> = new Subject<Setting[]>();

    public player: typeof YT;
    public namespace: Socket;

    private lang = LangManager;

    constructor(private http: HttpClient, private alertService: AlertService)
    {
        this.ownerChange.subscribe((val: Client) => this.owner = val);
        this.clientsChange.subscribe((val: Client[]) => this.clients = val);
        this.settingsChange.subscribe((val: Setting[]) => this.settings = val);
    }

    /**
     * Creates a room with provided RoomCreationData
     *
     * @param {RoomRequestData} room
     * @returns {Promise<void | string>}
     */
    public createRoom(room: RoomRequestData): Promise<string | void>
    {
        return this.http.post<{ id: string }>('/api/room/create', {room})
            .toPromise<{ id: string }>()
            .then((res) => res.id)
            .catch((error: HttpErrorResponse) =>
            {
                if (error.status >= 500)
                {
                    this.alertService.error(
                        this.lang.get('ERROR_INTERNAL_SERVER_ERROR_TITLE'),
                        this.lang.get('ERROR_INTERNAL_SERVER_ERROR_MESSAGE'), 10
                    );
                }
                else
                {
                    this.alertService.error(
                        this.lang.get('ERROR_INVALID_ROOM_PARAMS_TITLE'),
                        this.lang.get('ERROR_INVALID_ROOM_PARAMS_MESSAGE'), 10
                    );
                }
            });
    }

    /**
     * Checks provided permission id on room setting and returns its value
     *
     * @param {Permission} id Permission to check
     * @returns {boolean} Result of setting value
     */
    public checkSetting(id: Permission): boolean
    {
        return !!this.settings.find((s) => s.perm.id === id).value;
    }
}
