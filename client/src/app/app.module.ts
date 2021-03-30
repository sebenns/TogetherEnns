import {BrowserModule} from '@angular/platform-browser';
import {NgModule} from '@angular/core';
import player from 'lottie-web';

import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {HomeComponent} from './pages/home/home.component';
import {RoomComponent} from './pages/room/room.component';
import {VideoPlayerComponent} from './components/video-player/video-player.component';
import {ChatComponent} from './components/chat/chat.component';
import {LottieModule} from 'ngx-lottie';
import {HttpClientModule} from '@angular/common/http';
import {ToastsComponent} from './components/toasts/toasts.component';

export const playerFactory = () => player;

@NgModule({
    declarations: [
        AppComponent,
        HomeComponent,
        RoomComponent,
        VideoPlayerComponent,
        ChatComponent,
        ToastsComponent,
    ],
    imports     : [
        BrowserModule,
        HttpClientModule,
        AppRoutingModule,
        LottieModule.forRoot({player: playerFactory})
    ],
    providers   : [],
    bootstrap   : [AppComponent]
})
export class AppModule {}
