import {SpecialChar, Util} from '../../utils/Utils';
import {Client} from './Client';

export interface RoomSettings
{
  [key: string]: boolean;
}

export class Room
{
  public readonly id: string;
  public owner: Client;

  public clients: Client[] = [];
  public settings: RoomSettings = {};

  constructor(id: string)
  {
    this.id = Util.replaceSpecialChars(id,
      SpecialChar.html |
      SpecialChar.sharpS |
      SpecialChar.umlauts |
      SpecialChar.whitespace);
  }
}
