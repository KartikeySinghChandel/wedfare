export interface PhotoItem {
  id: string;
  src: string;
  title: string;
  eventTag: string;
  guestIds: string[];
  liked: boolean;
  watermarked: boolean;
  backedUp: boolean;
  timestamp: string;
}

export interface WeddingRecord {
  id: string;
  code: string;
  couple: string;
  city: string;
  date: string;
  photoCount: number;
  statusTag: 'Logo on' | 'Face scan' | 'WhatsApp';
  backupLabel: 'Drive saved' | 'PIN shared' | 'Guests notified';
  pin: string;
  coverImage: string;
  watermarkEnabled: boolean;
  driveFolder: string;
  guestsNotified: number;
  photos: PhotoItem[];
}

export interface WatermarkSettings {
  studioName: string;
  subtext: string;
  position:
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'middle-left'
    | 'center'
    | 'middle-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';
  opacity: number;
  scale: number;
  color: 'white' | 'gold' | 'ink';
}

export interface PlanItem {
  id: string;
  name: string;
  price: string;
  period: string;
  subtitle: string;
  badge?: string;
  features: string[];
  highlight?: boolean;
}

export interface StudioUser {
  studioName: string;
  ownerName: string;
  email: string;
  phone: string;
  planId: string;
  loggedInAt: string;
}

export const INITIAL_WATERMARK: WatermarkSettings = {
  studioName: 'AARAV FILMS',
  subtext: 'Luxury Wedding Stories',
  position: 'bottom-right',
  opacity: 0.78,
  scale: 1,
  color: 'white',
};

export const PLANS: PlanItem[] = [
  {
    id: 'mail-monthly',
    name: 'Mail',
    price: '₹399',
    period: '/ month',
    subtitle: 'Unlimited weddings',
    features: [
      'Unlimited AI face scans',
      'Auto logo watermark (position + opacity)',
      'One upload with Google Drive backup',
      'Full album access via secure PIN',
      'Email notifications in studio name',
    ],
  },
  {
    id: 'mail-yearly',
    name: 'Mail Year',
    price: '₹3,999',
    period: '/ year',
    subtitle: 'Unlimited weddings',
    badge: 'Save 16%',
    features: [
      'Everything in Mail Monthly',
      'Unlimited weddings all year',
      '2 months free compared to monthly',
      'Priority Drive sync queue',
      'Per-guest heart photo selection',
    ],
  },
  {
    id: 'wa-monthly',
    name: 'WhatsApp',
    price: '₹599',
    period: '/ month',
    subtitle: 'Unlimited weddings',
    badge: 'Most Popular',
    highlight: true,
    features: [
      'Everything in Mail plan',
      'Automated WhatsApp + Email alerts',
      'Messages sent in your studio name',
      'Instant QR card & wedding code',
      'Per-guest heart selection reports',
    ],
  },
  {
    id: 'wa-yearly',
    name: 'WhatsApp Year',
    price: '₹5,999',
    period: '/ year',
    subtitle: 'Unlimited weddings',
    badge: 'Best Value',
    features: [
      'Everything in WhatsApp Monthly',
      'Unlimited weddings all year',
      '2 months free compared to monthly',
      'White-label wedding portal links',
      'Dedicated studio onboarding support',
    ],
  },
];

export const CLIENT_SHOWCASE_PHOTOS = [
  {
    id: 'c1',
    src: '/images/wedding-hero-1.png',
    couple: 'Anvi & Kabir',
    city: 'Udaipur Palace',
    code: 'ANVI-9SJV',
    tag: 'Royal Ceremony',
  },
  {
    id: 'c2',
    src: '/images/wedding-hero-2.png',
    couple: 'Meher & Arjun',
    city: 'Jaipur Courtyard',
    code: 'MEHR-4KLP',
    tag: 'Haldi & Sangeet',
  },
  {
    id: 'c3',
    src: '/images/wedding-hero-3.png',
    couple: 'Ira & Dev',
    city: 'Heritage Haveli',
    code: 'IRAD-7QWE',
    tag: 'Bridal Portrait',
  },
  {
    id: 'c4',
    src: '/images/wedding-hero-4.png',
    couple: 'Sana & Rohan',
    city: 'Mumbai Waterfront',
    code: 'SANA-2MNB',
    tag: 'Sparkler Reception',
  },
  {
    id: 'c5',
    src: '/images/wedding-event-1.png',
    couple: "Riya's 1st Birthday",
    city: 'Delhi Gardens',
    code: 'RIYA-8BDY',
    tag: 'Family Milestone',
  },
  {
    id: 'c6',
    src: '/images/wedding-landscape-1.png',
    couple: 'Tara & Vikram',
    city: 'Lake Pichola',
    code: 'TARA-5LKP',
    tag: 'Sunset Mandap',
  },
];

const SHARED_PHOTOS = (prefix: string): PhotoItem[] => [
  {
    id: `${prefix}-1`,
    src: '/images/wedding-hero-1.png',
    title: 'Golden hour pheras',
    eventTag: 'Ceremony',
    guestIds: ['me', 'couple', 'family'],
    liked: true,
    watermarked: true,
    backedUp: true,
    timestamp: '2 mins ago',
  },
  {
    id: `${prefix}-2`,
    src: '/images/wedding-hero-2.png',
    title: 'Marigold shower in courtyard',
    eventTag: 'Haldi',
    guestIds: ['me', 'friends'],
    liked: false,
    watermarked: true,
    backedUp: true,
    timestamp: '5 mins ago',
  },
  {
    id: `${prefix}-3`,
    src: '/images/wedding-hero-3.png',
    title: 'Haveli window bridal portrait',
    eventTag: 'Bridal',
    guestIds: ['couple', 'family'],
    liked: true,
    watermarked: true,
    backedUp: true,
    timestamp: '12 mins ago',
  },
  {
    id: `${prefix}-4`,
    src: '/images/wedding-hero-4.png',
    title: 'Sparkler grand exit',
    eventTag: 'Reception',
    guestIds: ['me', 'couple', 'friends'],
    liked: false,
    watermarked: true,
    backedUp: true,
    timestamp: '18 mins ago',
  },
  {
    id: `${prefix}-5`,
    src: '/images/wedding-landscape-1.png',
    title: 'Lakefront mandap at dusk',
    eventTag: 'Venue',
    guestIds: ['couple'],
    liked: false,
    watermarked: true,
    backedUp: true,
    timestamp: '24 mins ago',
  },
  {
    id: `${prefix}-6`,
    src: '/images/wedding-event-1.png',
    title: 'Garden family toast',
    eventTag: 'Family',
    guestIds: ['me', 'family'],
    liked: false,
    watermarked: true,
    backedUp: true,
    timestamp: '31 mins ago',
  },
];

export const INITIAL_WEDDINGS: WeddingRecord[] = [
  {
    id: 'w-anvi',
    code: 'ANVI-9SJV',
    couple: 'Anvi & Kabir',
    city: 'Udaipur',
    date: 'Nov 2026',
    photoCount: 184,
    statusTag: 'Logo on',
    backupLabel: 'Drive saved',
    pin: '2408',
    coverImage: '/images/wedding-hero-1.png',
    watermarkEnabled: true,
    driveFolder: 'Google Drive / WedFace / Anvi-Kabir-Udaipur',
    guestsNotified: 142,
    photos: SHARED_PHOTOS('anvi'),
  },
  {
    id: 'w-meher',
    code: 'MEHR-4KLP',
    couple: 'Meher & Arjun',
    city: 'Jaipur',
    date: 'Dec 2026',
    photoCount: 96,
    statusTag: 'Face scan',
    backupLabel: 'PIN shared',
    pin: '1102',
    coverImage: '/images/wedding-hero-2.png',
    watermarkEnabled: true,
    driveFolder: 'Google Drive / WedFace / Meher-Arjun-Jaipur',
    guestsNotified: 88,
    photos: SHARED_PHOTOS('meher'),
  },
  {
    id: 'w-riya',
    code: 'RIYA-8BDY',
    couple: 'Riya’s first birthday',
    city: 'Delhi',
    date: 'Dec 2026',
    photoCount: 64,
    statusTag: 'WhatsApp',
    backupLabel: 'Guests notified',
    pin: '5519',
    coverImage: '/images/wedding-event-1.png',
    watermarkEnabled: true,
    driveFolder: 'Google Drive / WedFace / Riya-Birthday-Delhi',
    guestsNotified: 52,
    photos: SHARED_PHOTOS('riya'),
  },
];

export const COMPARISON_ROWS = [
  {
    feature: 'Starting price',
    wedface: { text: '₹399 / month · ₹3,999 / yr', tone: 'strong' as const },
    samaro: { text: '₹7,200 – ₹25,500 / year', tone: 'neutral' as const },
    kwikpic: { text: '₹3,490 – ₹8,000 / year', tone: 'neutral' as const },
    fotoowl: { text: '₹494 / month', tone: 'neutral' as const },
  },
  {
    feature: 'Face scan limit',
    wedface: { text: 'Unlimited', tone: 'yes' as const },
    samaro: { text: 'Plan limit', tone: 'maybe' as const },
    kwikpic: { text: 'Plan limit', tone: 'maybe' as const },
    fotoowl: { text: 'Plan limit', tone: 'maybe' as const },
  },
  {
    feature: 'Auto logo watermark',
    wedface: { text: 'Yes, position + opacity', tone: 'yes' as const },
    samaro: { text: 'Higher plans', tone: 'maybe' as const },
    kwikpic: { text: 'Extra ₹1,000', tone: 'no' as const },
    fotoowl: { text: 'Yes', tone: 'yes' as const },
  },
  {
    feature: 'Upload once, auto-save to Drive',
    wedface: { text: 'Yes', tone: 'yes' as const },
    samaro: { text: 'No', tone: 'no' as const },
    kwikpic: { text: 'No', tone: 'no' as const },
    fotoowl: { text: 'No', tone: 'no' as const },
  },
  {
    feature: 'Guest needs account',
    wedface: { text: 'No — selfie only', tone: 'yes' as const },
    samaro: { text: 'No', tone: 'yes' as const },
    kwikpic: { text: 'Yes', tone: 'no' as const },
    fotoowl: { text: 'Register', tone: 'maybe' as const },
  },
  {
    feature: 'WhatsApp + email notify',
    wedface: { text: 'Yes, with studio name', tone: 'yes' as const },
    samaro: { text: 'WhatsApp bot', tone: 'yes' as const },
    kwikpic: { text: 'Limited', tone: 'maybe' as const },
    fotoowl: { text: 'Credits', tone: 'maybe' as const },
  },
  {
    feature: 'Photo selection (hearts)',
    wedface: { text: 'Yes, per guest', tone: 'yes' as const },
    samaro: { text: 'Higher plans', tone: 'maybe' as const },
    kwikpic: { text: 'Standard+', tone: 'maybe' as const },
    fotoowl: { text: 'Yes', tone: 'maybe' as const },
  },
  {
    feature: 'Full album with PIN',
    wedface: { text: 'Yes', tone: 'yes' as const },
    samaro: { text: 'No', tone: 'no' as const },
    kwikpic: { text: 'No', tone: 'no' as const },
    fotoowl: { text: 'No', tone: 'no' as const },
  },
  {
    feature: '1 free wedding (new studio)',
    wedface: { text: 'Yes, 1 month', tone: 'yes' as const },
    samaro: { text: 'Trial', tone: 'maybe' as const },
    kwikpic: { text: '1,000 photos', tone: 'maybe' as const },
    fotoowl: { text: '1,000 images', tone: 'maybe' as const },
  },
];

export const STORAGE_KEYS = {
  user: 'wedface_studio_user_v1',
  weddings: 'wedface_weddings_v1',
  watermark: 'wedface_watermark_v1',
  credentials: 'wedface_credentials_v1',
};

export function loadWeddings(): WeddingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.weddings);
    if (!raw) return INITIAL_WEDDINGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_WEDDINGS;
  } catch {
    return INITIAL_WEDDINGS;
  }
}

export function saveWeddings(list: WeddingRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.weddings, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function loadWatermark(): WatermarkSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.watermark);
    if (!raw) return INITIAL_WATERMARK;
    return { ...INITIAL_WATERMARK, ...JSON.parse(raw) };
  } catch {
    return INITIAL_WATERMARK;
  }
}

export function saveWatermark(wm: WatermarkSettings) {
  try {
    localStorage.setItem(STORAGE_KEYS.watermark, JSON.stringify(wm));
  } catch {
    // ignore storage errors
  }
}

export function loadStudioUser(): StudioUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStudioUser(user: StudioUser | null) {
  try {
    if (!user) localStorage.removeItem(STORAGE_KEYS.user);
    else localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function generateWeddingCode(couple: string): string {
  const clean = (couple.split('&')[0] || 'WED')
    .replace(/[^A-Za-z]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, 'X');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${clean}-${suffix}`;
}

export function parseWeddingCode(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  const wMatch = s.match(/\/w\/([A-Za-z0-9-]{3,40})/);
  if (wMatch) return wMatch[1].toUpperCase();
  const qMatch = s.match(/[?&]code=([A-Za-z0-9-]{3,40})/i);
  if (qMatch) return qMatch[1].toUpperCase();
  if (/^https?:\/\//i.test(s)) {
    const tail = s.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop() || '';
    return /^[A-Za-z0-9-]{3,40}$/.test(tail) ? tail.toUpperCase() : '';
  }
  const cleaned = s.replace(/[^A-Za-z0-9-]/g, '');
  return cleaned.length >= 3 && cleaned.length <= 40 ? cleaned.toUpperCase() : '';
}

export function positionToClasses(pos: WatermarkSettings['position']): string {
  switch (pos) {
    case 'top-left':
      return 'top-4 left-4 items-start text-left';
    case 'top-center':
      return 'top-4 left-1/2 -translate-x-1/2 items-center text-center';
    case 'top-right':
      return 'top-4 right-4 items-end text-right';
    case 'middle-left':
      return 'top-1/2 -translate-y-1/2 left-4 items-start text-left';
    case 'center':
      return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 items-center text-center';
    case 'middle-right':
      return 'top-1/2 -translate-y-1/2 right-4 items-end text-right';
    case 'bottom-left':
      return 'bottom-4 left-4 items-start text-left';
    case 'bottom-center':
      return 'bottom-4 left-1/2 -translate-x-1/2 items-center text-center';
    case 'bottom-right':
    default:
      return 'bottom-4 right-4 items-end text-right';
  }
}
