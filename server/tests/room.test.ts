import {Room} from '../src/sockets/rooms/Room';
import {Client} from '../src/sockets/clients/Client';
import {Socket} from 'socket.io';
import {Permission, Setting} from '../src/sockets/settings/Setting';

describe('Room', () =>
{
    describe('Room Functionality', () =>
    {
        it('should change owner of room', () =>
        {
            const owner: Client = new Client('0');
            const newOwner: Client = new Client('1');
            const room: Room = new Room('id', owner);

            room.changeOwner(newOwner);

            expect(room.owner === owner).toBeFalsy();
            expect(room.owner).toEqual(newOwner);
        });

        it('should change settings of room', () =>
        {
            const setting: Setting = new Setting(Permission.OnlyOwner, true);
            const room: Room = new Room('id', null);

            room.changeSetting(setting);
            expect(room.settings.find(s => s.id === setting.id)).toEqual(setting);
        });

        it('should check if client is owner of room', () =>
        {
            const owner: Client = new Client('0');
            const room: Room = new Room('id', owner);

            expect(room.clientIsOwner(owner)).toBeTruthy();
        });

        it('should get client by sessionId', () =>
        {
            const room: Room = new Room('id', null);

            for (let i = 0; i <= 10; i++)
            {
                room.clients.push(new Client(`${i}`));
            }

            const foundClient: Client = room.getClientBy(null, '5');
            expect(foundClient).toBeTruthy();
        });

        it('should get client by socketId', () =>
        {
            const room: Room = new Room('id', null);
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
            const room: Room = new Room('id', null);
            expect(room.namespace !== undefined).toBeTruthy();
            expect(room.namespace.name).toEqual(`/${room.id}`);
        });
    });
});
