/** Pictures are cached for a year. Raise this number after redrawing any of them. */
const ART_VERSION = 2;

/** Big pictures also come as 'md' (full screen on a phone) and 'lg' (desktop). */
export const art = (name: string, size?: 'md' | 'lg') => `/art/${name}${size ? `-${size}` : ''}.webp?v=${ART_VERSION}`;
