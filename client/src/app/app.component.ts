import {Component, OnInit} from '@angular/core';
import {LocalStorage} from '../utils/LocalStorage';
import {LangManager, Languages} from '../utils/LangManager';

@Component({
  selector   : 'app-root',
  templateUrl: './app.component.html',
  styleUrls  : ['./app.component.scss']
})
export class AppComponent implements OnInit
{
  public ngOnInit()
  {
    const langStorage: LocalStorage = new LocalStorage('language');
    const langStorageCode: Languages = langStorage.getItems() as Languages;

    if (window.navigator.language.slice(0, 2) === 'de' && !langStorageCode || langStorageCode === Languages.german)
    {
      LangManager.setLanguage(Languages.german);
    }
    else
    {
      LangManager.setLanguage(Languages.english);
    }
  }
}
