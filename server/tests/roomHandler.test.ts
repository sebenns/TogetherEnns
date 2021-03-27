import {app} from '../src/start';
import {RoomCreateData, RoomHandler} from '../src/sockets/rooms/RoomHandler';
import {Client} from '../src/sockets/clients/Client';
import {Room} from '../src/sockets/rooms/Room';

const request = require('supertest');

describe('RoomHandler', () =>
{
    describe('RoomHandler Functionality', () =>
    {
        it('should create a new room', () =>
        {
            const roomId: string = 'love', owner: Client = new Client('id');
            const data: RoomCreateData = {id: roomId, owner};

            expect(RoomHandler.rooms.length).toEqual(0);
            RoomHandler.createRoom(data);

            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            expect(RoomHandler.rooms[0].id).toEqual(roomId);
            expect(RoomHandler.rooms[0].owner).toEqual(owner);
        });

        it('should delete a created room', () =>
        {
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            RoomHandler.deleteRoom(RoomHandler.rooms[0]);
            expect(RoomHandler.rooms.length).toEqual(0);
        });
    });

    describe('RoomHandler Endpoint', () =>
    {
        afterEach(() =>
        {
            RoomHandler.rooms.length = 0;
        })

        it('should create a new room', async () =>
        {
            const res = await request(app)
                .post('/api/room/create')
                .send({
                    room: {
                        id: "MyLovelyRoom"
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('room');
            expect(res.body.room.id).toBe('MyLovelyRoom');
            expect(typeof res.body.room.id === 'string').toBeTruthy();
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            expect(RoomHandler.rooms.find((r: Room) => r.id === 'MyLovelyRoom')).toBeTruthy();
        });

        it('should create a new room without room in request', async () =>
        {
            const res = await request(app)
                .post('/api/room/create')
                .send({
                    room: null
                });
            expect(res.statusCode).toEqual(201);
            expect(typeof res.body.room.id === 'string').toBeTruthy();
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
        });

        it('should create a room with provided owner name', async () =>
        {
            const res = await request(app)
                .post('/api/room/create')
                .send({
                    room: {
                        id   : 'Love',
                        owner: {
                            name: 'BananaKing'
                        }
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(typeof res.body.room.id === 'string').toBeTruthy();
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            expect(RoomHandler.rooms.find((r: Room) => r.id === 'Love').owner?.name).toEqual('BananaKing');
        });

        it('should fail to create a new room with special characters', async () =>
        {
            const res = await request(app)
                .post('/api/room/create')
                .send({
                    room: {
                        id: '<script>'
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('room');
            expect((res.body.room.id as string).includes('<')).toBeFalsy();
            expect((res.body.room.id as string).includes('>')).toBeFalsy();
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
        });

        it('should fail to create a new room with owner name containing special characters', async () =>
        {
            const res = await request(app)
                .post('/api/room/create')
                .send({
                    room: {
                        owner: {
                            name: '<script>'
                        }
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('room');
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            expect((RoomHandler.rooms[0].owner?.name as string).includes('<')).toBeFalsy();
            expect((RoomHandler.rooms[0].owner?.name as string).includes('>')).toBeFalsy();
        });
    });
});
