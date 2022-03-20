import {Injectable} from '@angular/core';
import {Subject} from 'rxjs';

export interface Video
{
    id: string;
    youtubeId: string;
    currentTime: number;
    speed: number;
}

export interface CustomPlaylist
{
    id: string;
    name: string;
    playlist: Video[];
}

@Injectable({
    providedIn: 'root'
})
export class PlaylistService
{
    public playlist: Video[] = [];
    public history: Video[] = [];
    public customPlaylists: CustomPlaylist[] = [];

    public playlistChange: Subject<Video[]> = new Subject<Video[]>();
    public historyChange: Subject<Video[]> = new Subject<Video[]>();
    public customPlaylistsChange: Subject<CustomPlaylist> = new Subject<CustomPlaylist>();

    constructor()
    {
        this.playlistChange.subscribe((val: Video[]) => this.playlist = val);
        this.historyChange.subscribe((val: Video[]) => this.history = val);
        this.customPlaylistsChange.subscribe((val: CustomPlaylist) =>
        {
            const customPlaylist = this.customPlaylists.find((playlist: CustomPlaylist) => playlist.id === val.id);
            if (customPlaylist) customPlaylist.playlist = val.playlist;
        });
    }
}
