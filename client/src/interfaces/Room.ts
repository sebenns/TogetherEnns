import {Client} from '../../../server/src/sockets/clients/Client';
import {RoomListener} from '../../../server/src/sockets/rooms/RoomListener';
import {RoomSettings} from '../../../server/src/sockets/rooms/Room';
import {SpecialChar, Util} from '../../../server/src/utils/Utils';

export class Room
{
  public readonly id: string;
  public owner: Client;

  public listener: RoomListener;

  public clients: Client[] = [];
  public settings: RoomSettings = {};

  constructor(id: string, owner: Client) {
    this.id = Util.replaceSpecialChars(id,
      SpecialChar.HTML |
      SpecialChar.SharpS |
      SpecialChar.Umlauts |
      SpecialChar.Whitespace);
    this.owner = owner;
  }

}
