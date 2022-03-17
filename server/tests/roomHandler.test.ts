import {app} from '../src/app';
import {RoomCreateData, RoomHandler} from '../src/sockets/rooms/RoomHandler';
import {Client} from '../src/sockets/clients/Client';
import {Room} from '../src/sockets/rooms/Room';

const request = require('supertest');
const apiPath = '/api/room/create';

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
                .post(apiPath)
                .send({
                    room: {
                        id   : "MyLovelyRoom",
                        owner: {name: 'Banana'}
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
            expect(RoomHandler.rooms.find((r: Room) => r.id === 'MyLovelyRoom'.toLowerCase())).toBeTruthy();
        });

        it('should fail to create a new room without room in request', async () =>
        {
            const res = await request(app)
                .post(apiPath)
                .send({
                    room: null
                });
            expect(res.statusCode).toEqual(400);
            expect(typeof res.body.error === 'string').toBeTruthy();
            expect(RoomHandler.rooms.length).toEqual(0);
        });

        it('should fail to create a room without owner name', async () =>
        {
            const res = await request(app)
                .post(apiPath)
                .send({
                    room: {
                        id: 'Love',
                    }
                });
            expect(res.statusCode).toEqual(400);
            expect(RoomHandler.rooms.length).toEqual(0);
        });

        it('should fail to create a new room with special characters', async () =>
        {
            const res = await request(app)
                .post(apiPath)
                .send({
                    room: {
                        id   : '<script>',
                        owner: {
                            name: '<script>'
                        }
                    }
                });
            expect(res.statusCode).toEqual(400);
            expect(RoomHandler.rooms.length).toEqual(0);
        });

        it('should rename the owner with special characters', async () =>
        {
            const res = await request(app)
                .post(apiPath)
                .send({
                    room: {
                        id   : 'love',
                        owner: {
                            name: '<script>'
                        }
                    }
                });
            expect(res.statusCode).toEqual(201);
            expect(RoomHandler.rooms[0].owner.name.includes('>')).toBeFalsy();
            expect(RoomHandler.rooms[0].owner.name.includes('<')).toBeFalsy();
            expect(RoomHandler.rooms.length).toBeGreaterThan(0);
        });
    });
});
