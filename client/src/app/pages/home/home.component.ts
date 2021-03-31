import {Component} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {LangManager} from '../../../utils/LangManager';
import {Router} from '@angular/router';
import {Util} from '../../../utils/Utils';

@Component({
    selector   : 'app-home',
    templateUrl: './home.component.html',
    styleUrls  : ['./home.component.scss']
})
export class HomeComponent
{
    public lang = LangManager;
    public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};

    constructor(private router: Router) {}

    // Navigates to a randomly generated room id
    public handleJoinRoom(): void
    {
        this.router.navigate(['room', Util.generatedUName()]);
    }
}
