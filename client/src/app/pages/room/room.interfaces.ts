export interface RoomEvent
{
    clientList?: ClientData[];
    owner?: ClientData;
    client?: ClientData;
}

export interface ClientInformation
{
    ready: boolean;
}

export interface ClientData
{
    name: string;
    data: ClientInformation;
    socketId: string;
}
