import {Client} from '../../../server/src/sockets/clients/Client';
import {RoomListener} from '../../../server/src/sockets/rooms/RoomListener';
import {RoomSettings} from '../../../server/src/sockets/rooms/Room';

export class Room {
  public readonly id: string;
  public owner: Client;

  public listener: RoomListener;

  public clients: Client[] = [];
  public settings: RoomSettings = {};
}
