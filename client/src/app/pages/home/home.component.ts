import {Component, OnInit} from '@angular/core';
import {AnimationOptions} from 'ngx-lottie';
import {LangManager} from '../../../utils/LangManager';
import {Router} from '@angular/router';
import {Utils} from '../../../utils/Utils';

@Component({
    selector   : 'app-home',
    templateUrl: './home.component.html',
    styleUrls  : ['./home.component.scss']
})
export class HomeComponent implements OnInit
{
    public lang = LangManager;
    public playAnim: AnimationOptions = {path: '/assets/animations/play_button.json'};

    constructor(private router: Router) {}

    // Remove possible modal-backdrops due to bugs during a session
    public ngOnInit(): void
    {
        const possibleBackdrops: NodeListOf<HTMLElement> = document.querySelectorAll('.modal-backdrop');
        possibleBackdrops.forEach((node: HTMLElement) => node.remove());
    }

    // Navigates to a randomly generated room id
    public handleJoinRoom(): void
    {
        this.router.navigate(['room', Utils.generatedUName()]);
    }
}
