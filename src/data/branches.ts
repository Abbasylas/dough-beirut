export type BranchId = 'hamra' | 'adma';

export type Branch = {
  id: BranchId;
  name: string;
  /** Shown on the page. */
  phone: string;
  /** Hours in 24h Beirut time. */
  opens: number;
  closes: number;
  /** Text sent to Google Maps search. */
  mapsQuery: string;
  /** TODO confirm with the bakery: street address. Nothing is shown while this is null. */
  address: string | null;
};

// TODO confirm with the bakery:
//  - opening days (the Instagram bio gives hours only, so the site assumes the same hours every day)
//  - whether both numbers accept WhatsApp
//  - which branch takes catering orders
export const branches: Branch[] = [
  { id: 'hamra', name: 'Hamra', phone: '+961 3 531 521', opens: 8, closes: 22, mapsQuery: 'Dough Beirut Hamra Beirut Lebanon', address: null },
  { id: 'adma', name: 'Adma', phone: '+961 3 164 146', opens: 8, closes: 23, mapsQuery: 'Dough Beirut Adma Lebanon', address: null },
];

export const instagram = { handle: '@doughbeirut', url: 'https://www.instagram.com/doughbeirut/' };

export const digits = (phone: string) => phone.replace(/\D/g, '');
export const telUrl = (b: Branch) => `tel:+${digits(b.phone)}`;
export const mapsUrl = (b: Branch) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address ?? b.mapsQuery)}`;
