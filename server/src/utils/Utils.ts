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
     * Checks on special characters in the given string specified by which flags have been set.
     *
     * @param {string} stringToCheck the string which should be cleaned
     * @param {SpecialChar} flag the flags which to check the string with
     */
    public static checkSpecialChars(stringToCheck: string, flag: SpecialChar): boolean
    {
        if (flag & SpecialChar.umlauts && /[ä-üÄ-Ü]/g.test(stringToCheck))
        { return true; }

        if (flag & SpecialChar.sharpS && /ß/g.test(stringToCheck))
        { return true; }

        if (flag & SpecialChar.whitespace && /[ ]/g.test(stringToCheck))
        { return true; }

        if (flag & SpecialChar.nonAlphaNumeric && /[^0-9a-zA-Zä-üÄ-Ü ]/g.test(stringToCheck))
        { return true; }

        return flag & SpecialChar.html && /[<>"'&]/g.test(stringToCheck);
    }

    /**
     * Creates a deep copy of an provided element without type binding
     *
     * @param {T} obj The object to clone
     * @returns {T} Copy without references to old obj
     */
    public static deepClone<T>(obj: T): T
    {
        const safeStringify = require('fast-safe-stringify');
        return JSON.parse(safeStringify(obj));
    }
}
