import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {HomeComponent} from './pages/home/home.component';
import {RoomComponent} from './pages/room/room.component';
import {RoomGuard} from './guards/room.guard';

const routes: Routes = [
    {path: '', component: HomeComponent},
    {path: 'room/:id', component: RoomComponent, canActivate: [RoomGuard]},
    {path: '**', redirectTo: ''}
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule {}
