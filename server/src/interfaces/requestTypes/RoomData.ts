import {Client} from '../../sockets/clients/Client';

export type RoomData = {
    id?: string;
    name: string;
    owner?: Client;
}
