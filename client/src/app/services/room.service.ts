import {Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {AlertService} from './alert.service';
import {LangManager} from '../../utils/LangManager';
import {Client} from '../interfaces/Client';
import {Socket} from 'socket.io-client';
import {Permission, PermLevel, SettingData} from '../components/settings-panel/settings.interfaces';
import {Subject} from 'rxjs';
import {RoomEvent} from '../pages/room/room.interfaces';
import {EVENTS} from '../app.events';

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
    public settings: SettingData[] = [];

    public ownerChange: Subject<Client> = new Subject<Client>();
    public clientsChange: Subject<Client[]> = new Subject<Client[]>();
    public settingsChange: Subject<SettingData[]> = new Subject<SettingData[]>();

    public player: typeof YT;
    public namespace: Socket;

    private lang = LangManager;

    constructor(private http: HttpClient, private alertService: AlertService)
    {
        this.ownerChange.subscribe((val: Client) => this.owner = val);
        this.clientsChange.subscribe((val: Client[]) => this.clients = val);
        this.settingsChange.subscribe((val: SettingData[]) => this.settings = val);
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
        return !!this.settings.find((s) => s.id === id).value;
    }

    /**
     * Checks provided permission level on room settings and return boolean indicating allowance
     *
     * @param {PermLevel} permLevel PermissionLevel to check on
     * @returns {boolean} Result of allowance
     */
    public checkPermLevel(permLevel: PermLevel): boolean
    {
        switch (permLevel)
        {
            case PermLevel.OnlyOwner:
                return this.namespace.id === this.owner.socketId;
            case PermLevel.OnlyUser:
                return this.namespace.id !== this.owner.socketId;
        }
        return true;
    }

    /**
     * Emits an event to the room to update the provided nickname of the current client-user
     *
     * @param {string} nickname Nickname to update
     */
    public updateNickname(nickname: string): void
    {
        const payload: RoomEvent = {client: {name: nickname, data: null, socketId: this.namespace.id}};
        this.namespace.emit(EVENTS.CLIENT.CLIENT_CHANGED_NAME, payload);
    }

    /**
     * Returns the current client from the client list (if socket is connected to a room)
     *
     * @returns {Client} Self-Client if existent in room or null
     */
    public getCurrentClient(): Client | null
    {
        const self = this.clients.find((c: Client) => c.socketId === this.namespace.id);
        return self ?? null;
    }
}
