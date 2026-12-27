export type BarberId = 'ameet' | 'josh';

export interface ServiceItem {
  id: string;
  barberId: BarberId;
  name: string;
  price: number;
  durationMinutes: number;
  durationLabel: string;
  summary: string;
  details: string;
  recommendedRank: number;
  category: 'haircut' | 'combo' | 'beard' | 'shave' | 'kids';
  bookingUrl: string;
}

export interface BarberProfile {
  id: BarberId;
  name: string;
  shortName: string;
  role: string;
  handle: string;
  instagramUrl: string;
  bookingUrl: string;
  hoursSummary: string;
  hoursLines: { days: string; hours: string }[];
  paymentNote?: string;
  shortBio: string;
  fullBio: string[];
  specialties: string[];
  craftImage: string;
  craftImageAlt: string;
  craftCaption: string;
}

export const ASSETS = {
  logo: '/assets/aistudio/image_91137f67.png',
  ameetPortrait: '/assets/aistudio/348s_c10c138d.jpg',
  joshPortrait: '/assets/aistudio/1991FF81-1397-43CE-887B-77E8308AABD0_8b4f33a9.webp',
  tourExterior: '/assets/aistudio/image_510484cc.png',
  tourShopFloor: '/assets/aistudio/image_b7e8bf47.png',
  tourTurn180: '/assets/aistudio/image_b01d5acc.png',
  tourLounge: '/assets/aistudio/image_f4f43bfe.png',
  tourShampoo: '/assets/aistudio/image_89ec4d1e.png',
  heroRazor: '/src/assets/images/hero_steel_razor_1798334406540.jpg',
  shopInterior: '/src/assets/images/shop_new_location_1798334407698.jpg',
  craftAmeet: '/src/assets/images/craft_precision_fade_1798334408131.jpg',
  craftJosh: '/src/assets/images/craft_hot_towel_shave_1798334408287.jpg',
} as const;

export interface DroneTourStop {
  id: string;
  index: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  /** Subtle focal note for the tour stage */
  detail: string;
  /** Starting and ending scroll progress range [0, 1] */
  range: [number, number];
  /** Camera scale interpolation from start to end of this stop */
  scaleRange: [number, number];
  /** Camera X/Y pan percentages for smooth dolly feel */
  origin: string;
  panX: [number, number];
  panY: [number, number];
  /** True when this stop uses a lower-res photo that benefits from soft ambient framing */
  softAperture?: boolean;
  /** True for the 180-degree swivel transition */
  isTurn180?: boolean;
}

export const DRONE_TOUR_STOPS: DroneTourStop[] = [
  {
    id: 'exterior',
    index: '01',
    label: 'Exterior',
    title: '167 S P Street, Suite B',
    subtitle: 'Arriving outside our bigger Downtown Livermore storefront.',
    detail: 'Previously on Third Street · Reopened Dec 1, 2026',
    image: ASSETS.tourExterior,
    imageAlt: 'Exterior storefront of Steel Blade Barbershop at 167 S P Street, Suite B in Livermore, CA',
    range: [0, 0.22],
    scaleRange: [1.02, 1.24],
    origin: '54% 58%',
    panX: [0, -1.5],
    panY: [0, -1.8],
  },
  {
    id: 'floor',
    index: '02',
    label: 'Shop Floor',
    title: 'Inside the Cutting Floor',
    subtitle: 'Passing through the front door into backlit mirror stations and open chairs.',
    detail: 'Expanded layout · Dedicated tool-chest stations',
    image: ASSETS.tourShopFloor,
    imageAlt: 'Main interior floor of Steel Blade Barbershop with illuminated mirrors, black tool chest stations, and barber chairs',
    range: [0.22, 0.44],
    scaleRange: [1.04, 1.18],
    origin: '50% 48%',
    panX: [1.2, -1.2],
    panY: [0.5, -0.8],
    softAperture: true,
  },
  {
    id: 'turn',
    index: '03',
    label: '180° Turn',
    title: 'Turning Around to the Lounge',
    subtitle: 'A full 180° look back from the chairs toward the front windows and seating.',
    detail: 'Barber pole corner · Street-facing glass',
    image: ASSETS.tourTurn180,
    imageAlt: '180-degree view turning back toward the brown leather couch, waiting bench, and S P Street windows',
    range: [0.44, 0.65],
    scaleRange: [1.02, 1.16],
    origin: '42% 58%',
    panX: [-1.5, 1.2],
    panY: [0.4, -0.6],
    isTurn180: true,
  },
  {
    id: 'lounge',
    index: '04',
    label: 'Lounge Area',
    title: 'Resting & Lounging Area',
    subtitle: 'Unwind on the leather couch with live-edge tables before your chair is called.',
    detail: 'Relaxed waiting space · Daylight through front glass',
    image: ASSETS.tourLounge,
    imageAlt: 'Close-up of the resting and lounging area featuring a brown leather sofa, live-edge wood tables, and woven rug',
    range: [0.65, 0.83],
    scaleRange: [1.03, 1.18],
    origin: '50% 62%',
    panX: [0.8, -1.0],
    panY: [1.0, -1.2],
  },
  {
    id: 'shampoo',
    index: '05',
    label: 'Shampoo Suite',
    title: 'Back Shampoo & Wash Room',
    subtitle: 'Moving to the back of the shop with twin wash basins and our Livermore mural.',
    detail: 'Two shampoo stations · "Cut to the Chase" wall art',
    image: ASSETS.tourShampoo,
    imageAlt: 'Back shampoo room at Steel Blade Barbershop with two black wash chairs and the Cut to the Chase Livermore mural',
    range: [0.83, 1.0],
    scaleRange: [1.02, 1.14],
    origin: '50% 52%',
    panX: [0, 0],
    panY: [0.6, -1.4],
  },
];

export interface GiftCardOption {
  amount: number;
  label: string;
  covers: string;
}

export const GIFT_CARD_OPTIONS: GiftCardOption[] = [
  { amount: 40, label: '$40', covers: 'Covers Josh’s Teen Cut (12–18)' },
  { amount: 65, label: '$65', covers: 'Covers Ameet’s Kids Cut or Josh’s Cut & Beard' },
  { amount: 75, label: '$75', covers: 'Covers Ameet’s Adult Haircut (13+)' },
  { amount: 90, label: '$90', covers: 'Covers Adult Haircut With Beard or Full Face Shave & Cut' },
  { amount: 150, label: '$150', covers: 'Two adult cuts with Ameet or three cuts with Josh' },
  { amount: 200, label: '$200', covers: 'Multiple visits for cuts, beard trims & hot-towel shaves' },
];

export const SHOP_LINKS = {
  officialWebsite: 'https://www.steelbladebarbershop.com/',
  giftCard: 'https://app.squareup.com/gift/JSZPB8RDGDSZR/order',
  bookAmeet: 'https://square.site/book/XNVQS44VAR4EH/ameet-singh-livermore-ca',
  bookJosh: 'https://josh-moore---barber.square.site/',
  shopInstagram: 'https://www.instagram.com/_steelbladebarbershop_/',
  ameetInstagram: 'https://www.instagram.com/ameetthebarber/',
  joshInstagram: 'https://www.instagram.com/joshtherippper/',
  yelp: 'https://www.yelp.com/biz/steel-blade-barbershop-livermore',
  maps: 'https://www.google.com/maps/search/?api=1&query=167+S+P+Street+Suite+B+Livermore+CA+94550',
  phoneHref: 'tel:+19252927134',
  emailHref: 'mailto:ameetsingh652@gmail.com',
} as const;

export const SHOP_INFO = {
  name: 'Steel Blade Barbershop',
  shortName: 'Steel Blade',
  address: '167 S P Street, Suite B, Livermore, CA 94550',
  streetShort: '167 S P Street, Suite B',
  cityStateZip: 'Livermore, CA 94550',
  previousLocation: 'Previously on Third Street',
  reopenedDate: 'Dec 1, 2026',
  establishedYear: '2023',
  phoneDisplay: '(925) 292-7134',
  emailDisplay: 'ameetsingh652@gmail.com',
  shopHoursSummary: 'Mon–Fri 8AM–8PM · Sat–Sun 8AM–7PM',
  yelpRating: 4.8,
  yelpReviewCount: 64,
} as const;

export const BARBERS: Record<BarberId, BarberProfile> = {
  ameet: {
    id: 'ameet',
    name: 'Ameet Singh',
    shortName: 'Ameet',
    role: 'Owner & Master Barber',
    handle: '@ameetthebarber',
    instagramUrl: SHOP_LINKS.ameetInstagram,
    bookingUrl: SHOP_LINKS.bookAmeet,
    hoursSummary: 'Tue–Fri 10:00 AM – 7:00 PM · Sat 10:00 AM – 6:00 PM',
    hoursLines: [
      { days: 'Tue – Fri', hours: '10:00 AM – 7:00 PM' },
      { days: 'Saturday', hours: '10:00 AM – 6:00 PM' },
      { days: 'Sun & Mon', hours: 'Closed' },
    ],
    shortBio:
      'I was born and raised in Fairfield, CA, and first picked up clippers in the 11th grade. I built Steel Blade Barbershop to pair disciplined craftsmanship with tailored, welcoming service in Downtown Livermore.',
    fullBio: [
      'While earning my California barber license, I attended San Jose State University (SJSU) and graduated with a Bachelor’s degree in Business Management. That blend of hands-on craft and business leadership helped me found Steel Blade Barbershop in 2023 — now expanded into our bigger Suite B studio.',
      'Behind the chair, I focus on precision fades, structured tapers, balanced shear work, and crisp beard line-ups tailored to your hair texture and growth pattern.',
    ],
    specialties: ['Precision Fades', 'Tailored Consultations', 'Beard Line-Ups', 'Kids Cuts'],
    craftImage: ASSETS.ameetPortrait,
    craftImageAlt: 'Ameet Singh, owner of Steel Blade Barbershop, cutting hair while wearing a Steel Blade cap',
    craftCaption: 'Founder · Cutting since 11th grade',
  },
  josh: {
    id: 'josh',
    name: 'Josh Moore',
    shortName: 'Josh',
    role: 'Licensed Barber',
    handle: '@joshtherippper',
    instagramUrl: SHOP_LINKS.joshInstagram,
    bookingUrl: SHOP_LINKS.bookJosh,
    hoursSummary: 'By appointment via Square · Cash preferred',
    hoursLines: [
      { days: 'Appointments', hours: 'Schedule live via Square' },
      { days: 'Payment', hours: 'Cash preferred' },
    ],
    paymentNote: 'Cash preferred',
    shortBio:
      'I was born and raised right here in Livermore with deep family roots in the community — from the historic Sands Motel to the Donut Wheel. I specialize in modern and longer hairstyles across all hair textures.',
    fullBio: [
      'I have been licensed and cutting for approximately 1.5–2 years, and I bring genuine hometown pride to every chair session. I enjoy working with a wide variety of hair textures, densities, and lengths.',
      'From longer modern scissor cuts to traditional hot-lather straight-razor head and face shaves, I offer approachable rates with cash preferred at the chair.',
    ],
    specialties: ['Modern & Longer Styles', 'All Hair Textures', 'Hot-Towel Shaves', 'Straight-Razor Craft'],
    craftImage: ASSETS.joshPortrait,
    craftImageAlt: 'Josh Moore, licensed barber at Steel Blade Barbershop in Livermore',
    craftCaption: 'Livermore native · Modern cuts & hot-towel shaves',
  },
};

export const SERVICES: ServiceItem[] = [
  // Ameet Singh — 4 services
  {
    id: 'ameet-adult-cut',
    barberId: 'ameet',
    name: 'Adult Haircut (Ages 13+)',
    price: 75,
    durationMinutes: 45,
    durationLabel: '45 min',
    summary: 'Tailored precision cut, fade or shear work, and clean finish.',
    details:
      'Includes a one-on-one consultation, clipper or scissor execution tailored to your hair texture and growth pattern, neck cleanup, and finished styling.',
    recommendedRank: 1,
    category: 'haircut',
    bookingUrl: SHOP_LINKS.bookAmeet,
  },
  {
    id: 'ameet-adult-beard',
    barberId: 'ameet',
    name: 'Adult Haircut With Beard',
    price: 90,
    durationMinutes: 60,
    durationLabel: '1 hr',
    summary: 'Full tailored haircut paired with sculpted beard trim and sharp line-up.',
    details:
      'Our signature full grooming session combining an adult haircut with detailed beard shaping, symmetrical cheek and neckline edges, and clean finishing.',
    recommendedRank: 2,
    category: 'combo',
    bookingUrl: SHOP_LINKS.bookAmeet,
  },
  {
    id: 'ameet-kids-cut',
    barberId: 'ameet',
    name: 'Kids Haircut (Ages 12 & Below)',
    price: 65,
    durationMinutes: 45,
    durationLabel: '45 min',
    summary: 'Patient, clean haircut crafted for younger clients ages 12 and under.',
    details:
      'Unhurried 45-minute appointment with age-appropriate fades, classic tapers, or scissor trims in a welcoming downtown studio setting.',
    recommendedRank: 3,
    category: 'kids',
    bookingUrl: SHOP_LINKS.bookAmeet,
  },
  {
    id: 'ameet-beard-trim',
    barberId: 'ameet',
    name: 'Beard Trim / Line Up',
    price: 50,
    durationMinutes: 30,
    durationLabel: '30 min',
    summary: 'Crisp shaping, length balancing, and clean line work between cuts.',
    details:
      'Focused beard maintenance session designed to keep contours sharp, blend sideburns seamlessly, and refine density and length.',
    recommendedRank: 4,
    category: 'beard',
    bookingUrl: SHOP_LINKS.bookAmeet,
  },

  // Josh Moore — 8 services
  {
    id: 'josh-haircut',
    barberId: 'josh',
    name: 'Haircut',
    price: 50,
    durationMinutes: 60,
    durationLabel: '1 hr',
    summary: 'Consultation to find a hairstyle that works for you, haircut, and hair styling.',
    details:
      'Tailored for short, medium, or longer lengths across all hair textures. Includes thorough consultation, precision cutting, and product styling guidance.',
    recommendedRank: 1,
    category: 'haircut',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-cut-beard',
    barberId: 'josh',
    name: 'Haircut and Beard Trim',
    price: 65,
    durationMinutes: 90,
    durationLabel: '1 hr 30 min',
    summary: 'Consultation, haircut, beard trim & line up, and styling of both.',
    details:
      'Complete hair and beard refresh featuring a tailored cut, beard shaping with straight-razor edge definition, and coordinated styling.',
    recommendedRank: 2,
    category: 'combo',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-full-face-cut',
    barberId: 'josh',
    name: 'Full Face Shave and Haircut',
    price: 90,
    durationMinutes: 105,
    durationLabel: '1 hr 45 min',
    summary: 'Consultation, haircut & styling plus complete hot lather/towel straight-razor face shave.',
    details:
      'Our most thorough classic barbershop experience: a full consultation, cut, and styling paired with a traditional steamed towel, warm lather, and straight-razor face shave.',
    recommendedRank: 3,
    category: 'combo',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-teen-cut',
    barberId: 'josh',
    name: 'Teen Cut (12–18 Years Old)',
    price: 40,
    durationMinutes: 60,
    durationLabel: '1 hr',
    summary: 'Consultation, haircut, and hair styling.',
    details:
      'Dedicated full-hour appointment for teens looking for clean fades, textured crops, or modern longer flow cuts at an accessible rate.',
    recommendedRank: 4,
    category: 'kids',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-beard-trim',
    barberId: 'josh',
    name: 'Beard Trim',
    price: 30,
    durationMinutes: 30,
    durationLabel: '30 min',
    summary: 'Beard style consultation, trim, and line up using hot towel/lather and straight razor.',
    details:
      'Combines beard length balancing with classic hot-towel preparation, warm lather, and crisp straight-razor line work.',
    recommendedRank: 5,
    category: 'beard',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-head-shave-beard',
    barberId: 'josh',
    name: 'Full Head Shave and Beard Trim',
    price: 70,
    durationMinutes: 90,
    durationLabel: '1 hr 30 min',
    summary: 'Hot lather/towel straight-razor head shave plus beard consultation, trim, and line up.',
    details:
      'Smooth, irritation-conscious straight-razor head shave prepared with steamed towels and rich lather, finished with tailored beard grooming.',
    recommendedRank: 6,
    category: 'combo',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-head-shave',
    barberId: 'josh',
    name: 'Full Head Shave',
    price: 50,
    durationMinutes: 60,
    durationLabel: '1 hr',
    summary: 'Complete head shave utilizing hot lather/towel and straight razor.',
    details:
      'Traditional straight-razor head shave performed with layered hot towels, warm lather, and soothing post-shave finish.',
    recommendedRank: 7,
    category: 'shave',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
  {
    id: 'josh-face-shave',
    barberId: 'josh',
    name: 'Full Face Shave',
    price: 60,
    durationMinutes: 60,
    durationLabel: '1 hr',
    summary: 'Complete face shave utilizing hot lather/towel and straight razor.',
    details:
      'A classic barbershop wet shave featuring hot-towel softening, brushed warm lather, and meticulous straight-razor passes for a close finish.',
    recommendedRank: 8,
    category: 'shave',
    bookingUrl: SHOP_LINKS.bookJosh,
  },
];

export type LegalModalId = 'privacy' | 'terms' | 'safety';

export interface LegalModalContent {
  id: LegalModalId;
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

export const LEGAL_CONTENT: Record<LegalModalId, LegalModalContent> = {
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'Effective December 1, 2026',
    intro:
      'We respect your privacy. This policy explains exactly what happens when you visit our website and how we keep your information minimal.',
    sections: [
      {
        heading: '1. What This Website Does Not Collect',
        body: [
          'Our website has no user accounts, login forms, contact forms, payment checkout, advertising pixels, or public database. We do not collect, store, or sell your name, phone number, email address, or card details on this site.',
          'When you use our Service Price Estimator or preview eGift Card amounts, your selections stay strictly inside your browser and are cleared when you close or refresh the page.',
        ],
      },
      {
        heading: '2. Third-Party Services & Weather Lookup',
        body: [
          'Appointment bookings and digital eGift Card purchases take place directly on Square, and social or review links open Instagram, Yelp, or Google Maps under their own privacy policies.',
          'To match our storefront opening scene to current conditions in Downtown Livermore, your browser makes a read-only request to Open-Meteo using our fixed shop coordinates only — we never request or read your personal GPS location. Standard web fonts are also loaded from Google Fonts.',
        ],
      },
      {
        heading: '3. Cookies & California Privacy Rights (CCPA / CPRA)',
        body: [
          'We do not set tracking or advertising cookies and do not sell or share personal information for cross-context behavioral advertising. Hosting providers may retain brief technical server logs to keep the site reliable and secure.',
          'Under the California Consumer Privacy Act (as amended by the CPRA), you have the right to ask what personal information a business holds, request deletion, or request correction. If you have any privacy questions about our shop records (such as Square appointment details you shared directly with us), email ameetsingh652@gmail.com or call (925) 292-7134.',
        ],
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms & Cancellation Policy',
    updated: 'Effective December 1, 2026',
    intro:
      'By using this website or booking a chair with us, you agree to these studio guidelines for our Downtown Livermore location.',
    sections: [
      {
        heading: '1. Appointments, Walk-Ins & Arrival',
        body: [
          'We prefer appointments so every client gets unhurried chair time, and we encourage you to call (925) 292-7134 to check same-day walk-in availability. All online bookings go through each barber’s dedicated Square page.',
          'We are located at 167 S P Street, Suite B, Livermore, CA 94550. Service durations and prices shown on this site are accurate as of our December 1, 2026 reopening; final pricing, taxes (if applicable), and open time slots are confirmed on Square when you book.',
        ],
      },
      {
        heading: '2. Cancellations & Rescheduling',
        body: [
          'Because chair time is reserved specifically for you, please reschedule or cancel through your Square confirmation link as early as possible if your plans change. Any applicable notice windows or late-cancellation terms set by your barber are displayed directly on Square before you confirm.',
          'If you are running late or need same-day help, please call us at (925) 292-7134.',
        ],
      },
      {
        heading: '3. Payments & eGift Cards',
        body: [
          'Ameet processes online bookings through Square. For appointments with Josh, cash is preferred at the chair. Official digital eGift Cards are sold and managed through Square under Square’s gift card terms and are redeemable toward in-studio services.',
          'All photos, branding, and site content belong to Steel Blade Barbershop unless credited otherwise. Prices and hours may be updated from time to time without prior notice.',
        ],
      },
    ],
  },
  safety: {
    id: 'safety',
    title: 'Safety, Support & Accessibility',
    updated: 'Effective December 1, 2026',
    intro:
      'We care about your safety in the chair and online. Here is how we handle sanitation, secure links, and accessibility at Steel Blade Barbershop.',
    sections: [
      {
        heading: '1. California State Board Sanitation',
        body: [
          'We are licensed California barbers and follow California Board of Barbering and Cosmetology health and sanitation standards for every appointment — including proper disinfection of clippers, guards, shears, and combs, fresh neck strips and capes, and safe straight-razor and hot-towel practices.',
        ],
      },
      {
        heading: '2. Secure External Links & No Stored Data',
        body: [
          'Our website does not accept file uploads, store sensitive messages, or collect payment details directly. Every external link opens in a new tab with referrer protection (noopener noreferrer). Before entering payment details online, confirm your browser is on Square’s official domain.',
        ],
      },
      {
        heading: '3. Accessibility & Direct Support',
        body: [
          'We want everyone in Downtown Livermore to feel welcome in our shop and on our website. If you need assistance booking an appointment, have questions about access to Suite B, or run into any issue using this website, please email ameetsingh652@gmail.com or call (925) 292-7134 so we can help you directly.',
        ],
      },
    ],
  },
};
