import {adjectives, colors, uniqueNamesGenerator} from 'unique-names-generator';

const ffDictionary = [
    'Paladin', 'Warrior', 'DarkKnight', 'Gunbreaker', 'WhiteMage', 'Scholar', 'Astrologian', 'Sage', 'Monk', 'Dragoon',
    'Ninja', 'Samurai', 'Reaper', 'Bard', 'Machinist', 'Dancer', 'BlackMage', 'Summoner', 'RedMage', 'BlueMage',
    'Thancred', 'Yshtola', 'Alisaie', 'Alphinaud', 'Zenos', 'Gaius', 'EmetSelch', 'Hytholodaeus', 'Venat', 'Urianger'
];

export enum SpecialChar
{
    umlauts         = 1 << 0,
    sharpS          = 1 << 1,
    nonAlphaNumeric = 1 << 2,
    whitespace      = 1 << 3,
    html            = 1 << 4,
    all             = (1 << 16) - 1
}

export class Utils
{
    /**
     * Replaces special characters in the given string specified by which flags have been set.
     *
     * @param {string} stringToClean the string which should be cleaned
     * @param {SpecialChar} flag the flags which to clear the string with
     */
    public static replaceSpecialChars(stringToClean: string, flag: SpecialChar): string
    {
        if (flag & SpecialChar.umlauts)
        {
            stringToClean = stringToClean.replace(/ä/g, 'ae')
                .replace(/ö/g, 'oe')
                .replace(/ü/g, 'ue')
                .replace(/Ä/g, 'AE')
                .replace(/Ü/g, 'UE')
                .replace(/Ö/g, 'OE');
        }

        if (flag & SpecialChar.sharpS)
        {stringToClean = stringToClean.replace(/ß/g, 'ss');}

        if (flag & SpecialChar.nonAlphaNumeric)
        {stringToClean = stringToClean.replace(/[^0-9a-zA-Zä-üÄ-Ü ]/g, '');}

        if (flag & SpecialChar.whitespace)
        {stringToClean = stringToClean.replace(/[ ]/g, '-');}

        if (flag & SpecialChar.html)
        {
            stringToClean = stringToClean.replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        return stringToClean;
    }

    /**
     * Creates a deep copy of an provided element without type binding
     *
     * @param {T} obj The object to clone
     * @returns {T} Copy without references to old obj
     */
    public static deepClone<T>(obj: T): T
    {
        return JSON.parse(JSON.stringify(obj));
    }

    // Generates an unique name and returning it
    public static generatedUName(): string
    {
        return uniqueNamesGenerator({
            dictionaries: [colors, adjectives, ffDictionary],
            separator   : '',
            length      : 3,
            style       : 'capital'
        });
    }

    // Finds a nested object by provided object to filter and the key to look for
    public static findNestedObject<T>(filterObject: T, key: string): any
    {
        let foundObject: any;
        Object.keys(filterObject).some((k: string) =>
        {
            if (k === key)
            {
                foundObject = filterObject[k];
                return true;
            }
            if (filterObject[k] && typeof filterObject[k] === 'object')
            {
                foundObject = this.findNestedObject(filterObject[k], key);
                return foundObject !== undefined;
            }
        });
        return foundObject;
    }

    // Checks if keyboard interaction for a specified modal is allowed - allowed if all modals - except self - are closed.
    public static isModalInteractionAllowed(currentModalId: string): boolean
    {
        const modalInstances: HTMLElement[] = Array.from(document.querySelectorAll<HTMLElement>('.modal.show'));
        const isAnyModalOpen = modalInstances.length > 0;
        const isSpecifiedModalOpen = modalInstances.find((e: HTMLElement) => e.id === currentModalId);
        return isAnyModalOpen && !isSpecifiedModalOpen;
    }
}
