export interface RoomEvent
{
    clientList?: ClientData[];
    owner?: ClientData;
    client?: ClientData;
}

export interface ClientData
{
    name: string;
    socketId: string;
}
