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

export interface CoverDesign {
  theme: 'editorial' | 'minimal' | 'cinematic' | 'framed';
  title: string;
  subtitle: string;
  dateLine: string;
  font: 'Instrument Serif' | 'Playfair Display' | 'Newsreader';
  textColor: 'white' | 'gold' | 'ivory';
  overlayOpacity: number;
}

export type ClientStage = 'Booked' | 'Shooting' | 'Editing' | 'Delivered';

export interface WeddingRecord {
  id: string;
  code: string;
  couple: string;
  clientPhone: string;
  clientEmail: string;
  eventType: 'Wedding' | 'Pre-Wedding' | 'Engagement' | 'Reception' | 'Birthday' | 'Other';
  city: string;
  date: string;
  stage: ClientStage;
  packageAmount: number;
  paidAmount: number;
  notes: string;
  photoCount: number;
  statusTag: 'Logo on' | 'Face scan' | 'WhatsApp';
  backupLabel: 'Drive saved' | 'PIN shared' | 'Guests notified';
  pin: string;
  coverImage: string;
  coverDesign: CoverDesign;
  watermarkEnabled: boolean;
  allowDownload: boolean;
  driveFolder: string;
  driveLink: string;
  rawDriveLink?: string;
  videoLink?: string;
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
  xPct: number; // 0..100 for free drag on white/black boards
  yPct: number; // 0..100
  opacity: number;
  scale: number;
  color: 'white' | 'gold' | 'ink';
  customLogoDataUrl?: string;
}

export interface InstagramGateSettings {
  username: string;
  enabled: boolean;
}

export interface LeadMessage {
  id: string;
  sender: 'client' | 'studio';
  text: string;
  time: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Quoted' | 'Booked' | 'Lost';

export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  city: string;
  budget: string;
  status: LeadStatus;
  source: 'Website Inquiry' | 'Instagram' | 'WhatsApp' | 'Referral';
  unread: boolean;
  createdAt: string;
  messages: LeadMessage[];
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
  city?: string;
  bio?: string;
  instagram?: string;
  planId: string;
  loggedInAt: string;
}

export const INITIAL_WATERMARK: WatermarkSettings = {
  studioName: 'AURELIA ATELIER',
  subtext: 'Bespoke Wedding Stories',
  position: 'bottom-right',
  xPct: 84,
  yPct: 84,
  opacity: 0.85,
  scale: 1,
  color: 'white',
};

export const INITIAL_IG_GATE: InstagramGateSettings = {
  username: 'yourstudio',
  enabled: true,
};

export const INITIAL_LEADS: LeadRecord[] = [
  {
    id: 'lead-1',
    name: 'Ritika & Karan',
    phone: '+91 98201 44512',
    email: 'ritika.kapoor@gmail.com',
    eventType: 'Wedding',
    eventDate: '14 Feb 2027',
    city: 'Udaipur',
    budget: '₹1,80,000',
    status: 'New',
    source: 'Website Inquiry',
    unread: true,
    createdAt: 'Today, 11:40 AM',
    messages: [
      {
        id: 'm1',
        sender: 'client',
        text: 'Hi! We saw your Udaipur wedding showcase and love the editorial style. Are you available for 14–16 Feb 2027? We also want the selfie photo delivery for guests.',
        time: '11:40 AM',
      },
    ],
  },
  {
    id: 'lead-2',
    name: 'Shruti & Manav',
    phone: '+91 98111 72340',
    email: 'shruti.m@gmail.com',
    eventType: 'Engagement',
    eventDate: '28 Jan 2027',
    city: 'Jaipur',
    budget: '₹65,000',
    status: 'Quoted',
    source: 'Instagram',
    unread: false,
    createdAt: 'Yesterday',
    messages: [
      {
        id: 'm2',
        sender: 'client',
        text: 'Hey! Looking for candid photography + highlight film for our Jaipur engagement.',
        time: '4:15 PM',
      },
      {
        id: 'm3',
        sender: 'studio',
        text: 'Hi Shruti! We are available on 28 Jan 2027. Our Engagement package is ₹65,000 including WedFace AI guest selfie gallery & Drive backup.',
        time: '4:28 PM',
      },
      {
        id: 'm4',
        sender: 'client',
        text: 'That sounds great! Can we jump on a quick call tomorrow evening?',
        time: '5:02 PM',
      },
    ],
  },
  {
    id: 'lead-3',
    name: 'Aanya Verma',
    phone: '+91 97654 21098',
    email: 'aanya.v@gmail.com',
    eventType: 'Pre-Wedding',
    eventDate: '10 Mar 2027',
    city: 'Goa',
    budget: '₹55,000',
    status: 'Contacted',
    source: 'WhatsApp',
    unread: false,
    createdAt: '2 days ago',
    messages: [
      {
        id: 'm5',
        sender: 'client',
        text: 'Please share your Goa pre-wedding shoot packages.',
        time: '2:10 PM',
      },
    ],
  },
];

export const PLANS: PlanItem[] = [
  {
    id: 'mail-monthly',
    name: 'Mail',
    price: '₹399',
    period: '/ month',
    subtitle: 'Unlimited weddings',
    features: [
      'Unlimited AI face scans',
      'Auto logo watermark (drag + opacity)',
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
      'Instagram follow gate + Leads CRM',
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
    clientPhone: '+91 98765 11223',
    clientEmail: 'anvi.kabir@gmail.com',
    eventType: 'Wedding',
    city: 'Udaipur',
    date: 'Nov 2026',
    stage: 'Delivered',
    packageAmount: 145000,
    paidAmount: 145000,
    notes: 'Requested golden hour mandap cover. Full family selection received.',
    photoCount: 184,
    statusTag: 'Logo on',
    backupLabel: 'Drive saved',
    pin: '2408',
    coverImage: '/images/wedding-hero-1.png',
    coverDesign: {
      theme: 'editorial',
      title: 'Anvi & Kabir',
      subtitle: 'A Royal Celebration at Lake Pichola',
      dateLine: 'Udaipur · November 2026',
      font: 'Instrument Serif',
      textColor: 'white',
      overlayOpacity: 0.45,
    },
    watermarkEnabled: true,
    allowDownload: true,
    driveFolder: 'Google Drive / WedFace / Anvi-Kabir-Udaipur',
    driveLink: 'https://drive.google.com/drive/folders/anvi-kabir-udaipur-demo',
    rawDriveLink: '',
    videoLink: '',
    guestsNotified: 142,
    photos: SHARED_PHOTOS('anvi'),
  },
  {
    id: 'w-meher',
    code: 'MEHR-4KLP',
    couple: 'Meher & Arjun',
    clientPhone: '+91 98100 55442',
    clientEmail: 'meher.arjun@gmail.com',
    eventType: 'Wedding',
    city: 'Jaipur',
    date: 'Dec 2026',
    stage: 'Editing',
    packageAmount: 120000,
    paidAmount: 80000,
    notes: 'Balance payment pending before RAW delivery.',
    photoCount: 96,
    statusTag: 'Face scan',
    backupLabel: 'PIN shared',
    pin: '1102',
    coverImage: '/images/wedding-hero-2.png',
    coverDesign: {
      theme: 'framed',
      title: 'Meher & Arjun',
      subtitle: 'Forever Begins in the Pink City',
      dateLine: 'Jaipur · December 2026',
      font: 'Playfair Display',
      textColor: 'gold',
      overlayOpacity: 0.5,
    },
    watermarkEnabled: true,
    allowDownload: false,
    driveFolder: 'Google Drive / WedFace / Meher-Arjun-Jaipur',
    driveLink: 'https://drive.google.com/drive/folders/meher-arjun-jaipur-demo',
    guestsNotified: 88,
    photos: SHARED_PHOTOS('meher'),
  },
  {
    id: 'w-riya',
    code: 'RIYA-8BDY',
    couple: 'Riya’s first birthday',
    clientPhone: '+91 99100 88219',
    clientEmail: 'riya.parents@gmail.com',
    eventType: 'Birthday',
    city: 'Delhi',
    date: 'Dec 2026',
    stage: 'Delivered',
    packageAmount: 35000,
    paidAmount: 35000,
    notes: 'Pastel ivory theme. Parents loved the instant selfie album.',
    photoCount: 64,
    statusTag: 'WhatsApp',
    backupLabel: 'Guests notified',
    pin: '5519',
    coverImage: '/images/wedding-event-1.png',
    coverDesign: {
      theme: 'minimal',
      title: 'Riya Turns One',
      subtitle: 'Garden Afternoon Celebration',
      dateLine: 'Delhi · December 2026',
      font: 'Newsreader',
      textColor: 'ivory',
      overlayOpacity: 0.35,
    },
    watermarkEnabled: true,
    allowDownload: true,
    driveFolder: 'Google Drive / WedFace / Riya-Birthday-Delhi',
    driveLink: 'https://drive.google.com/drive/folders/riya-birthday-delhi-demo',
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
    wedface: { text: 'Yes, drag + opacity', tone: 'yes' as const },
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
  weddings: 'wedface_weddings_v2',
  watermark: 'wedface_watermark_v2',
  igGate: 'wedface_ig_gate_v1',
  leads: 'wedface_leads_v1',
  credentials: 'wedface_credentials_v1',
};

export function loadWeddings(): WeddingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.weddings);
    if (!raw) return INITIAL_WEDDINGS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_WEDDINGS;
    return parsed.map((item) => ({
      ...item,
      allowDownload: item.allowDownload !== undefined ? item.allowDownload : true,
    }));
  } catch {
    return INITIAL_WEDDINGS;
  }
}

export function saveWeddings(list: WeddingRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.weddings, JSON.stringify(list));
  } catch {
    // ignore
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
    // ignore
  }
}

export function loadIgGate(): InstagramGateSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.igGate);
    return raw ? { ...INITIAL_IG_GATE, ...JSON.parse(raw) } : INITIAL_IG_GATE;
  } catch {
    return INITIAL_IG_GATE;
  }
}

export function saveIgGate(ig: InstagramGateSettings) {
  try {
    localStorage.setItem(STORAGE_KEYS.igGate, JSON.stringify(ig));
  } catch {
    // ignore
  }
}

export function loadLeads(): LeadRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.leads);
    if (!raw) return INITIAL_LEADS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_LEADS;
  } catch {
    return INITIAL_LEADS;
  }
}

export function saveLeads(list: LeadRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(list));
  } catch {
    // ignore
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
    // ignore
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

export function formatINR(amount: number): string {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}
