import {Component, OnInit} from '@angular/core';

declare const Plyr;

@Component({
  selector: 'app-video-player',
  templateUrl: './video-player.component.html',
  styleUrls: ['./video-player.component.scss']
})
export class VideoPlayerComponent implements OnInit {

  private player;

  constructor() { }

  ngOnInit(): void {
    this.player = new Plyr('#plyr');
  }


}
