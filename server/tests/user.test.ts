import {app} from '../src/start';

const session = require('supertest-session');

describe('User Endpoints', () =>
{
    describe('Nickname', () =>
    {
        let testSession = null;

        beforeEach(() =>
        {
            testSession = session(app);
        })

        it('should set a nickname in a session', async () =>
        {
            const res = await testSession
                .post('/api/user/nickname')
                .send({
                    nickname: "MyLove"
                });

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('nickname');
        });

        it('should fail to set a nickname', async () =>
        {
            const res = await testSession
                .post('/api/user/nickname')
                .send({
                    nickname: undefined
                });

            expect(res.statusCode).toEqual(400);
        });
    })
});
