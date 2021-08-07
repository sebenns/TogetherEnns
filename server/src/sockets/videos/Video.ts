import {v4 as uuidv4} from 'uuid';
import {SpecialChar, Util} from '../../utils/Utils';

export class Video
{
    public readonly id: string;
    public startTime: number;

    constructor(startTime: number)
    {
        this.id = uuidv4();
        this.startTime = startTime;
    }
}

export class YTVideo extends Video
{
    public youtubeId: string;

    constructor(youtubeId: string, startTime: number)
    {
        super(startTime);
        this.youtubeId = Util.replaceSpecialChars(youtubeId, SpecialChar.html);
    }
}
