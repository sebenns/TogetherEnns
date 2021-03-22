import {Room, RoomSettings} from '../src/sockets/rooms/Room';
import {Client} from '../src/sockets/clients/Client';
import {Socket} from 'socket.io';

describe('Room', () =>
{
    describe('Room Functionality', () =>
    {
        it('should change owner of room', () =>
        {
            const owner: Client = new Client('0');
            const newOwner: Client = new Client('1');
            const room: Room = new Room('id', 'name', owner);

            room.changeOwner(newOwner);

            expect(room.owner === owner).toBeFalsy();
            expect(room.owner).toEqual(newOwner);
        });

        it('should change settings of room', () =>
        {
            const settings: RoomSettings = {onlyHost: false};
            const newSettings: RoomSettings = {onlyHost: true, requestHost: true};
            const advancedSettings: RoomSettings = {onlyHost: false, customSetting: true}
            const room: Room = new Room('id', 'name', null);

            room.changeSettings(settings);
            expect(room.settings).toEqual(settings);

            room.changeSettings(newSettings);
            expect(room.settings).toEqual(newSettings);
            expect(room.settings.onlyHost).toBeTruthy();

            room.changeSettings(advancedSettings);
            expect(room.settings.onlyHost).toBeFalsy();
            expect(room.settings.customSetting).toBeTruthy();
            expect(room.settings.requestHost).toBeTruthy();
        });

        it('should check if client is owner of room', () =>
        {
            const owner: Client = new Client('0');
            const room: Room = new Room('id', 'name', owner);

            expect(room.clientIsOwner(owner)).toBeTruthy();
        });

        it('should get client by sessionId', () =>
        {
            const room: Room = new Room('id', 'name', null);

            for (let i = 0; i <= 10; i++)
            {
                room.clients.push(new Client(`${i}`));
            }

            const foundClient: Client = room.getClientBy(null, '5');
            expect(foundClient).toBeTruthy();
        });

        it('should get client by socketId', () =>
        {
            const room: Room = new Room('id', 'name', null);
            const socket: Socket = {id: '5'} as Socket;

            for (let i = 0; i <= 10; i++)
            {
                room.clients.push(new Client(`${i}`).setSocket(socket));
            }

            const foundClient: Client = room.getClientBy(socket.id);
            expect(foundClient).toBeTruthy();
        });

        it('should have create a namespace for listener', () =>
        {
            const room: Room = new Room('id', 'name', null);
            expect(room.namespace !== undefined).toBeTruthy();
            expect(room.namespace.name).toEqual(`/${room.id}`);
        });
    });
});
