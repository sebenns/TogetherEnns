import {Component, OnInit} from '@angular/core';
import {LocalStorage} from '../utils/LocalStorage';
import {LangManager, Languages} from '../utils/LangManager';
import {Meta, MetaDefinition} from '@angular/platform-browser';

@Component({
    selector   : 'app-root',
    templateUrl: './app.component.html',
    styleUrls  : ['./app.component.scss']
})
export class AppComponent implements OnInit
{
    constructor(private metaService: Meta) {}

    public ngOnInit()
    {
        this.initMetaTags();
        this.initOpenGraphTags();
        this.initTwitterTags();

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

    // Initializes meta tags for current application
    private initMetaTags(): void
    {
        const tags: MetaDefinition[] = [
            {
                name   : 'title',
                content: 'TogetherEnns - Give Your Time Sense.'
            },
            {
                name: 'description', content: 'A funny way to watch videos together with your ' +
                    'unfunny friends. Take care that they don\'t flame you for posting unwanted videos. Feels fucking batman.'
            },
            {
                name   : 'keywords',
                content: 'togetherenns, watch, together, togethertube, watch2gether, videos, youtube, alternative'
            },
            {
                name   : 'robots',
                content: 'index, follow, max-snippet:[120], max-image-preview:[large]'
            }
        ];
        this.metaService.addTags(tags);
    }

    // Initializes open graph tags for current application
    private initOpenGraphTags(): void
    {
        const tags: MetaDefinition[] = [
            {
                property: 'og:title',
                content : 'TogetherEnns - Give Your Time Sense.'
            },
            {
                property: 'og:image',
                content : 'https://togetherenns.de/assets/embeds/togetherenns_embed_var_1.png'
            },
            {
                property: 'og:type',
                content : 'website'
            },
            {
                property: 'og:url',
                content : 'https://togetherenns.de'
            },
            {
                property: 'og:site_name',
                content : 'TogetherEnns - Give Your Time Sense.',
            },
            {
                property: 'og:description', content: 'A funny way to watch videos together with your ' +
                    'unfunny friends. Take care that they don\'t flame you for posting unwanted videos. Feels fucking batman.'
            }
        ];
        this.metaService.addTags(tags);
    }

    // Initializes twitter tags for current application
    private initTwitterTags(): void
    {
        const tags: MetaDefinition[] = [
            {
                name   : 'twitter:card',
                content: 'summary_large_image'
            },
            {
                name   : 'twitter:title',
                content: 'TogetherEnns - Give Your Time Sense.'
            },
            {
                name: 'twitter:description', content: 'A funny way to watch videos together with your ' +
                    'unfunny friends. Take care that they don\'t flame you for posting unwanted videos. Feels fucking batman.'
            },
            {
                name   : 'twitter:image',
                content: 'https://togetherenns.de/assets/embeds/togetherenns_embed_var_1.png'
            },
            {
                name   : 'twitter:site',
                content: '@sebb_uwu'
            },
            {
                name   : 'twitter:creator',
                content: '@sebb_uwu'
            }
        ];
        this.metaService.addTags(tags);
    }
}
