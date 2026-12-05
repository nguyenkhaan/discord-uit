export function hueFromString(seed: string): number {
    let hash = 0;
    for (const character of seed)
        hash = (hash * 31 + character.codePointAt(0)!) % 360;
    return hash;
}
