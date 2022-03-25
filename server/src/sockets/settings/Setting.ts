export enum Permission
{
    OnlyOwner,
    BlockRequestOwner,
    LoopVideo,
    AutoPilot,
    ShufflePlaylist,
    LoopPlaylist
}

export class Setting
{
    public id: Permission;
    public value: boolean;

    constructor(id: Permission, value: boolean)
    {
        this.id = id;
        this.value = value;
    }

    // Setter for permission returning current object
    public setPermission(value: boolean): this
    {
        this.value = value;
        return this;
    }
}
