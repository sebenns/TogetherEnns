import { httpServer } from './app';

const port: number = Number(process.env.PORT) || 1337;

httpServer.listen(port, (): void => {
  console.info(`TogetherEnns Server has been started and is running on port ${port}.`);
});
