import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class RoomService
{
  constructor(private http: HttpClient) {}

  public createRoom(name: string): void
  {
    this.http.post('/api/room/create', {room: {name}}).toPromise().then((res) => console.log(res));
  }
}
