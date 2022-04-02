import {Util} from './Utils';
import {sprintf} from 'sprintf-js';

const ANY_ORIGIN_API = 'https://api.allorigins.win/raw?url=';
const PLAYLIST_URI = 'https://m.youtube.com/playlist?list=%s';
const MIX_URI = 'https://m.youtube.com/watch?v=%s&list=%s'

interface InitialData
{
    contents: { [key: string]: string };
    metadata: { [key: string]: string };
    microfromat: { [key: string]: string };
    responseContext: { [key: string]: string };
    sidebar: { [key: string]: string };
    topbar: { [key: string]: string };
    trackingParams: string;
}

interface PlaylistVideo
{
    playlistVideoRenderer?: {
        index: { simpleText: string };
        isPlayable: boolean;
        lengthSeconds: string;
        videoId: string;
    };
    playlistPanelVideoRenderer?: {
        index: { simpleText: string };
        lengthSeconds: string;
        videoId: string;
    };
}

export class YouTubeScrapper
{
    private static apiKey = '';

    /**
     * Retrieves a full playlist by scrapping initial data from YouTube.
     *
     * @param {string} playlistId PlaylistId to identify the playlist which have to be scrapped.
     * @param {string} videoId Scraps playlist videos from a loaded video page.
     * @returns {Promise<string[]>} An array containing videoId strings, which can be added to the playlist.
     */
    public static async getPlaylistVideos(playlistId: string, videoId: string = null): Promise<string[]>
    {
        try
        {
            const isYouTubeMix = !!videoId;
            const requestURI = isYouTubeMix ? sprintf(MIX_URI, videoId, playlistId) : sprintf(PLAYLIST_URI, playlistId);
            const requestKey = isYouTubeMix ? 'playlist' : 'playlistVideoListRenderer';

            const initialData: InitialData = await this.scrapInitialData(requestURI);
            const nestedObject = Util.findNestedObject(initialData, requestKey);
            const playlistData: { contents: PlaylistVideo[] } = isYouTubeMix ? nestedObject.playlist : nestedObject;
            const playlistVideos: string[] = [];

            for (const video of playlistData.contents)
            {
                const videoData = isYouTubeMix ? video.playlistPanelVideoRenderer : video.playlistVideoRenderer;
                playlistVideos.push(videoData.videoId);
            }

            return playlistVideos;
        }
        catch (error)
        {
            console.error(`An Error has occurred while fetching playlist videos: ${error.message}`);
            return [];
        }
    }

    // Retrieves the used APIKey from any responseObject
    private static getAPIKey(raw: string): string
    {
        const apiRegExpr = new RegExp(/"innertubeApiKey":"(.*?)"/);
        return apiRegExpr.exec(raw)[1] || '';
    }

    /**
     * Scraps initial data from YouTube - ANY_ORIGIN will be used to avoid cors problems.
     *
     * @param {string} uri Page which has to be scrapped by this method.
     * @returns {Promise<InitialData>} Returns the initial youtube data object parsed as JSON.
     */
    private static async scrapInitialData(uri: string): Promise<InitialData>
    {
        const dataRegExpr = new RegExp(/var ytInitialData =(.*);<\/script>/);
        const responseObject = await fetch(ANY_ORIGIN_API + encodeURIComponent(uri))
            .then((response: Response) =>
            {
                if (response.ok) return response.text();
                else return '';
            })
            .catch((error) =>
            {
                console.error(error.message);
                return '';
            });

        if (!this.apiKey) this.apiKey = this.getAPIKey(responseObject);
        return JSON.parse(dataRegExpr.exec(responseObject)[1] || '{}');
    }
}
