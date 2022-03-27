/**
 * A holder object for starting information.
 */
export interface StartAtInfo {
    hours: number;
    minutes: number;
    seconds: number;
}

/**
 * A holder object for playlist information.
 */
export interface PlaylistInfo {
    listId: string;
    index: number;
}

/**
 * Takes care of parsing a valid youtube url and provides handy information at that.
 */
export class YouTubeParser {
    /** The regex for identifying valid hostnames. */
    public static readonly regexValidHost = /^(?:www\.youtube\.com|youtu\.be)$/;
    /** The regex for identifying valid pathnames (slash followed by ids used by youtube). */
    public static readonly regexValidPathname = /^.*\/(?<id>[a-zA-Z0-9_-]{11})$/;
    /** The regex for identifying a valid id used by youtube. */
    public static readonly regexValidId = /^(?<id>[a-zA-Z0-9_-]{11})$/;
    /** The regex for identifying a valid starting information used by youtube. */
    public static readonly regexValidStartAt = /^((?<hVal>\d+)h)?((?<mVal>\d+)m)?((?<sVal>\d+)s?)?$/;

    /** A helper anchor element for parsing the url. */
    private parsedURL: HTMLAnchorElement;

    /** The id of the current video, if valid. */
    private id: string | null;
    /** The query string of the url, everything after the questionmark. */
    private queryString: string;

    /** The start-at information. */
    private startAtInfo: StartAtInfo;

    /** The playlist information. */
    private playlistInfo: PlaylistInfo;

    /**
     * Creates a new parser for the given url.
     *
     * @param url the url to initialize this parser with.
     */
    constructor(private url: string) {
        this.parseAndSetup(url);
    }

    /**
     * Preforms the check for a youtube-conform ID on an url string
     * and returns the id, if any.
     *
     * @param url the url to check for the id
     * @returns the id found or null, if none found.
     */
    public static checkForId(url: string): string | null {
        // Use the a element to parse the url for us.
        const parsedURL = document.createElement('a');
        parsedURL.href = url;

        // Construct the query information of the url.
        const queryParams = new URLSearchParams(parsedURL.search.substring(1));

        //Search for the id in the pathname (youtu.be), if not, then try query params (youtube).
        let id = YouTubeParser.regexValidPathname.exec(parsedURL.pathname)?.groups?.id ?? null;
        if (id === null) {
            id = YouTubeParser.regexValidId.exec(queryParams.get('v'))?.groups?.id;
        }

        return id;
    }

    /**
     * Preforms the check for a youtube-conform timing information on an url string
     * and returns said found information, if any.
     *
     * @param url the url to check for timing information
     * @returns the timing information wrapped in a StartAtInfo type or null, if none found.
     */
    public static checkForTime(url: string): StartAtInfo | null {
        // Use the a element to parse the url for us.
        const parsedURL = document.createElement('a');
        parsedURL.href = url;

        // Construct the query information of the url.
        const queryParams = new URLSearchParams(parsedURL.search.substring(1));

        // Get the point to start the video at out of the url parameters.
        const startAt = YouTubeParser.regexValidStartAt.exec(queryParams.get('t')) ?? null;
        if (startAt !== null) {
            const foundGroups = startAt.groups;

            return {
                hours: Number(foundGroups.hVal) || 0,
                minutes: Number(foundGroups.mVal) || 0,
                seconds: Number(foundGroups.sVal) || 0,
            };
        }

        return null;
    }

    /**
     * Returns the current url of this parser.
     *
     * @returns the url this parser was initialized with.
     */
    public getUrl(): string {
        return this.url;
    }

    /**
     * Sets the url of this parser, re-initializing all other information.
     *
     * @param url the new url.
     */
    public setUrl(url: string): void {
        this.url = url;
        this.parseAndSetup(url);
    }

    /**
     * Returns the canonical url of the current youtube video.
     *
     * @returns the youtube.com url or null if not valid.
     */
    public getCanonicalUrl(): string | null {
        if (!this.isValid()) {
            return null;
        }

        return `https://www.youtube.com/watch?v=${this.id}&${this.queryString}`;
    }

    /**
     * Returns the url for embedding the current youtube video.
     *
     * @returns the youtube.com/embed url or null if not valid.
     */
    public getEmbeddingURL(): string | null {
        if (!this.isValid()) {
            return null;
        }

        return `https://www.youtube.com/embed/${this.id}?${this.queryString}`;
    }

    /**
     * Returns the shorthand URL of the current youtube video.
     *
     * @returns the youtu.be url of the video or null if not valid.
     */
    public getShortURL(): string | null {
        if (!this.isValid()) {
            return null;
        }

        return `https://youtu.be/${this.id}?${this.queryString}`;
    }

    /**
     * Returns the id of the current youtube video.
     *
     * @returns the id or null if not valid.
     */
    public getId(): string | null {
        if (!this.isValid()) {
            return null;
        }

        return this.id;
    }

    /**
     * Checks whether the current youtube url is valid.
     *
     * @returns true, if the url is valid.
     */
     public isValid(): boolean {
        if (!YouTubeParser.regexValidHost.test(this.parsedURL.hostname)) {
            return false;
        }

        return !!this.id || !!this.playlistInfo;
    }

    /**
     * Return the start time (in seconds) of the current youtube video.
     *
     * @returns the seconds at which the video should start or null if not valid.
     */
    public getStartAtSecond(): number | null {
        if (!this.isValid() || !this.startAtInfo) {
            return null;
        }

        return this.startAtInfo.hours * 60 * 60 + this.startAtInfo.minutes * 60 + this.startAtInfo.seconds;
    }

    /**
     * Returns the id of the current playlist for this url.
     *
     * @returns the playlist id or null if none.
     */
    public getPlaylistId(): string | null {
        if (!this.isValid() || !this.playlistInfo) {
            return null;
        }

        return this.playlistInfo.listId;
    }

    /**
     * Returns the index of the current active video in the playlist.
     *
     * This should match the result of the getId() call, but can't be garantueed if omitted in requests with both
     * video and playlist ids. Defaults to 1 if omitted, but playlist info is given.
     *
     * @returns the index at which the playlist has been linked with or null if none.
     */
    public getPlaylistVideoIndex(): number | null {
        if (!this.isValid() || !this.playlistInfo) {
            return null;
        }

        return this.playlistInfo.index;
    }

    /**
     * Returns the url of the thumbnail for the current youtube video.
     *
     * @returns the thumbnail url.
     */
    public getThumbnailURL(): string | null {
        if (!this.isValid()) {
            return null;
        }

        return `https://img.youtube.com/vi/${this.id}/0.jpg`;
    }

    /**
     * Sets up the parser with the given url.
     *
     * @param url the url to set this parser up with
     */
    private parseAndSetup(url: string): void {
        // Use the a element to parse the url for us.
        this.parsedURL = document.createElement('a');
        this.parsedURL.href = url;

        // Construct the query information of the url.
        this.queryString = this.parsedURL.search.substring(1);
        const queryParams = new URLSearchParams(this.queryString);

        //Search for the id in the pathname (youtu.be), if not, then try query params (youtube).
        this.id = YouTubeParser.regexValidPathname.exec(this.parsedURL.pathname)?.groups?.id ?? null;
        if (this.id === null) {
            this.id = YouTubeParser.regexValidId.exec(queryParams.get('v'))?.groups?.id;
        }

        // Get the point to start the video at out of the url parameters.
        const startAt = YouTubeParser.regexValidStartAt.exec(queryParams.get('t')) ?? null;
        if (startAt !== null) {
            const foundGroups = startAt.groups;

            this.startAtInfo = {
                hours: Number(foundGroups.hVal) || 0,
                minutes: Number(foundGroups.mVal) || 0,
                seconds: Number(foundGroups.sVal) || 0,
            };
        }

        // Check for playlist information.
        if (queryParams.get('list')) {
            this.playlistInfo = {
                listId: queryParams.get('list'),
                index: Number(queryParams.get('index') ?? 1) // Defaults to 1 if not given.
            };
        }
    }
}
