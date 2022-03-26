export enum PermLevel
{
    OnlyOwner,
    OnlyUser,
    All,
}

export enum Permission
{
    OnlyOwner,
    BlockRequestOwner,
    LoopVideo,
    AutoPilot,
    ShufflePlaylist,
    LoopPlaylist
}

export interface Setting
{
    title: string;
    value?: boolean;
    img: string;
    activeImg?: string;
    fn?: (...params) => void;
    perm?: {
        id?: Permission;
        view: PermLevel;
        set: PermLevel;
    };
}

export interface SettingData
{
    id: Permission;
    value: boolean;
}
