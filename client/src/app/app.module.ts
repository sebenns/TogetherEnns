import {BrowserModule} from '@angular/platform-browser';
import {NgModule} from '@angular/core';
import player from 'lottie-web';

import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {HomeComponent} from './pages/home/home.component';
import {RoomComponent} from './pages/room/room.component';
import {VideoPlayerComponent} from './components/video-player/video-player.component';
import {LottieModule} from 'ngx-lottie';
import {HttpClientModule} from '@angular/common/http';
import {ToastsComponent} from './components/toasts/toasts.component';
import {SettingsPanelComponent} from './components/settings-panel/settings-panel.component';
import {ClientJoinWindowComponent} from './components/client-join-window/client-join-window.component';
import {ClientListComponent} from './components/client-list/client-list.component';
import {NavbarComponent} from './components/navbar/navbar.component';
import {FormsModule} from '@angular/forms';
import {VideoWidgetComponent} from './components/video-widget/video-widget.component';
import {PlaylistCanvasComponent} from './components/playlist-canvas/playlist-canvas.component';
import {PlaylistMenuComponent} from './components/playlist-menu/playlist-menu.component';
import {VideoSearchComponent} from './components/video-search/video-search.component';
import {SettingsWindowComponent} from './components/settings-window/settings-window.component';
import {HelpWindowComponent} from './components/help-window/help-window.component';
import {UiComponentsModule} from './ui-components/ui-components.module';

export const playerFactory = () => player;

@NgModule({
    declarations: [
        AppComponent,
        HomeComponent,
        RoomComponent,
        VideoPlayerComponent,
        ToastsComponent,
        SettingsPanelComponent,
        ClientJoinWindowComponent,
        ClientListComponent,
        NavbarComponent,
        VideoWidgetComponent,
        PlaylistCanvasComponent,
        PlaylistMenuComponent,
        VideoSearchComponent,
        SettingsWindowComponent,
        HelpWindowComponent,
    ],
    imports     : [
        BrowserModule,
        HttpClientModule,
        AppRoutingModule,
        LottieModule.forRoot({player: playerFactory}),
        FormsModule,
        UiComponentsModule
    ],
    providers   : [],
    bootstrap   : [AppComponent]
})
export class AppModule {}
