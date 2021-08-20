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
import {SettingsPanelComponent} from './components/settings-panel/settings-panel.component';
import {ClientSettingsComponent} from './components/client-settings/client-settings.component';
import {VideoManagerComponent} from './components/video-manager/video-manager.component';
import {ClientListComponent} from './components/client-list/client-list.component';
import {NavbarComponent} from './components/navbar/navbar.component';
import {FormsModule} from '@angular/forms';
import {VideoWidgetComponent} from './components/video-widget/video-widget.component';

export const playerFactory = () => player;

@NgModule({
    declarations: [
        AppComponent,
        HomeComponent,
        RoomComponent,
        VideoPlayerComponent,
        ChatComponent,
        ToastsComponent,
        SettingsPanelComponent,
        ClientSettingsComponent,
        VideoManagerComponent,
        ClientListComponent,
        NavbarComponent,
        VideoWidgetComponent,
    ],
    imports: [
        BrowserModule,
        HttpClientModule,
        AppRoutingModule,
        LottieModule.forRoot({player: playerFactory}),
        FormsModule
    ],
    providers   : [],
    bootstrap   : [AppComponent]
})
export class AppModule {}
