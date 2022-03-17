import * as path from 'path';
import * as fs from 'fs';
import * as CFG from '../../config.json';
import {sprintf} from 'sprintf-js';
import puppeteer from 'puppeteer/lib/cjs/puppeteer/node-puppeteer-core';

export class Renderer
{
    private static cachedDays: number = CFG.BOTS.CACHED_DAYS ?? 365;

    /**
     * Generates a response html-string for te-rooms containing Open Graph & Open Embed data
     * @param {string} hostName Current host for retrieving images of room-embed
     * @param {string} roomName Room name which will be used in the generation process
     * @returns {string} Generated html string
     */
    public static generateRoomFile(hostName: string, roomName: string): string
    {
        const roomFilePath: string = path.resolve(__dirname, 'room.html');

        try
        {
            const sentences: string[] = CFG.BOTS.SENTENCES as string[];
            const images: string[] = CFG.BOTS.IMAGES as string[];
            const randomSentence: string = sentences[Math.floor(Math.random() * sentences.length)];
            const randomImage: string = images[Math.floor(Math.random() * images.length)];

            let roomFile: string = fs.readFileSync(roomFilePath, 'utf-8');
            roomFile = roomFile.replace('RoomDescription', sprintf(randomSentence, roomName));
            roomFile = roomFile.replace('RoomImage', `https://${hostName}/assets/embeds/${randomImage}.png`);

            return roomFile;
        }
        catch (error)
        {
            console.error(`An Error has occurred while generating a room file: ${error}`);
            return '';
        }
    }

    /**
     * Generates a rendered version of the te-index page which will be cached. If a cached version already
     * exists, it will be used instead. Modification dates of cached and generated dist-index files will be
     * compared with each other.
     * @returns {Promise<string>} FilePath of generated index file.
     */
    public static async generateIndexFile(): Promise<string>
    {
        const indexFilePath: string = path.resolve(__dirname, 'index.html');
        const existentIndexFile: boolean = fs.existsSync(indexFilePath);

        try
        {
            if (existentIndexFile)
            {
                const fileTimeStamp: number = fs.statSync(indexFilePath).mtime.getTime();
                const agedTimeStamp: number = fileTimeStamp + (this.cachedDays * 24 * 60 * 60 * 1000);
                if (agedTimeStamp > new Date().getTime()) return indexFilePath;
            }

            const htmlString: string = await this.serverSideRenderer('https://togetherenns.de');
            fs.writeFileSync(indexFilePath, htmlString);
            return indexFilePath;
        }
        catch (error)
        {
            console.error(`An Error has occurred while generating an index file: ${error}`);
            return '';
        }
    }

    /**
     * Server-side-renderer for files provided by url. SPA-use-case.
     * @param {string} url Render provided page-url.
     * @returns {Promise<string>} Returns rendered html string.
     */
    public static async serverSideRenderer(url: string): Promise<string>
    {
        const browser = await puppeteer.launch({headless: true});
        const page = await browser.newPage();
        await page.goto(url, {waitUntil: 'networkidle0'});
        return await page.content();
    }
}
