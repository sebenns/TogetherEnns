import {Room} from './Room';
import {adjectives, animals, colors, names, uniqueNamesGenerator} from 'unique-names-generator';
import {SpecialChar, Util} from '../../utils/Utils';
import {Client} from '../clients/Client';

export type RoomCreateData = {
    id?: string;
    name: string;
    owner?: Client;
}

export class RoomHandler
{
    public static readonly rooms: Room[] = [];

    // Creates a room with provided roomData.
    public static createRoom(room: RoomCreateData): Room
    {
        const createdRoom: Room = new Room(
            this.generateUName(),
            Util.replaceSpecialChars(room.name, SpecialChar.HTML),
            room.owner);
        this.rooms.push(createdRoom);
        return createdRoom;
    }

    // Removes a room from the list of available rooms, deleting it due to that
    public static deleteRoom(room: Room): void
    {
        this.rooms.splice(this.rooms.indexOf(room), 1);
    }

    // Generates an unique name and returning it
    private static generateUName(): string
    {
        return uniqueNamesGenerator({
            dictionaries: [colors, adjectives, names, animals],
            separator   : '',
            length      : 4,
            style       : 'capital'
        });
    }
}
