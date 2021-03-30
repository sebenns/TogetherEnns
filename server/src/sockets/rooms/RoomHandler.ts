import {Room} from './Room';
import {Client} from '../clients/Client';

export type RoomCreateData = {
    id: string;
    owner: Client;
}

export class RoomHandler
{
    public static readonly rooms: Room[] = [];

    // Creates a room with provided roomData.
    public static createRoom(room: RoomCreateData): Room
    {
        const createdRoom: Room = new Room(room.id, room.owner);
        this.rooms.push(createdRoom);
        return createdRoom;
    }

    // Removes a room from the list of available rooms, deleting it due to that
    public static deleteRoom(room: Room): void
    {
        room.namespace.removeAllListeners();
        this.rooms.splice(this.rooms.indexOf(room), 1);
    }

    // Checks if roomId already exists in the list of available rooms
    public static roomIdAlreadyExists(roomId: string): boolean
    {
        return !!this.rooms.find((r: Room) => r.id === roomId);
    }
}
