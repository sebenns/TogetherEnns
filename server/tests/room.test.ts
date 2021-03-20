import {app} from '../src/start';
import {RoomHandler} from '../src/sockets/rooms/RoomHandler';
import {RoomData} from '../src/interfaces/requestTypes/RoomData';
import {Client} from '../src/sockets/clients/Client';

const request = require('supertest');

describe('Tis all about the Rooms', () =>
{
    describe('Room Creation', () =>
    {
        it('should create a new room', () =>
        {
            const name: string = 'love', owner: Client = new Client('id');
            const data: RoomData = {name, owner};

            expect(RoomHandler.rooms.length).toEqual(0);
            RoomHandler.createRoom(data);

            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            expect(RoomHandler.rooms[0].name).toEqual(name);
            expect(typeof RoomHandler.rooms[0].id).toEqual('string');
            expect(RoomHandler.rooms[0].owner).toEqual(owner);
            expect(RoomHandler.rooms[0].clients.length).toBeGreaterThan(0);
        });

        it('should delete a created room', () =>
        {
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            RoomHandler.deleteRoom(RoomHandler.rooms[0]);
            expect(RoomHandler.rooms.length).toEqual(0);
        });
    });

    describe('Room Creation Endpoint', () =>
    {
        it('should create a new room', async () =>
        {
            const res = await request(app)
                .post('/api/room/')
                .send({
                    room: {
                        name: "MyLovelyRoom"
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('room');
            expect(res.body.room.name).toBe('MyLovelyRoom');
            expect(typeof res.body.room.id === 'string').toBeTruthy();
        });

        it('should fail to create a new room', async () =>
        {
            const res = await request(app)
                .post('/api/room/')
                .send({
                    room: null
                });
            expect(res.statusCode).toEqual(400);
            expect(res.body.error).toBeTruthy();
        });

        it('should fail to create a new room with special characters', async () =>
        {
            const res = await request(app)
                .post('/api/room/')
                .send({
                    room: {
                        name: '<script>'
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('room');
            expect((res.body.room.name as string).includes('<')).toBeFalsy();
            expect((res.body.room.name as string).includes('>')).toBeFalsy();
        });
    });
});
