import { SHOP_LINKS, type BarberId } from '../data/barbershop';

export interface CatalogServiceRow {
  id: string;
  name: string;
  /** Exact price in USD */
  price: number;
  /** Exact duration in minutes (used for accurate estimator totals) */
  durationMinutes: number;
  /** Exact display duration label */
  durationLabel: string;
  /**
   * Direct booking URL for this exact service.
   * Defaults to each barber's official booking page; paste per-service
   * Square / Squarespace appointment URLs here anytime.
   */
  bookingUrl: string;
}

export interface BarberCatalogEntry {
  id: BarberId;
  name: string;
  role: string;
  handle: string;
  instagramUrl: string;
  portraitUrl: string;
  portraitMobileUrl?: string;
  portraitAlt: string;
  bio: string;
  specialty: string;
  availability: string;
  paymentNote: string;
  bookingUrl: string;
  services: CatalogServiceRow[];
}

/**
 * SINGLE SOURCE OF TRUTH — Verified Steel Blade Barbershop Service Menus.
 * Ameet Singh: 4 services (verified from Ameet's live booking menu).
 * Josh Moore: 8 services (verified from Josh's live booking menu).
 */
export const BARBER_CATALOG: [BarberCatalogEntry, BarberCatalogEntry] = [
  {
    id: 'ameet',
    name: 'Ameet Singh',
    role: 'Owner & Master Barber',
    handle: '@ameetthebarber',
    instagramUrl: SHOP_LINKS.ameetInstagram,
    portraitUrl: '/assets/opt/ameet.webp',
    portraitMobileUrl: '/assets/opt/ameet-m.webp',
    portraitAlt:
      'High-resolution portrait of Ameet Singh cutting hair in a black Steel Blade Barbershop cap',
    bio: 'I grew up in Fairfield and earned my California barber license while graduating with a Business degree from SJSU. I have been cutting since 11th grade, focusing on structured silhouettes and consistent finishes.',
    specialty: 'Precision Fades · Tapers · Beard Line-Ups',
    availability: 'Tue–Fri 10 AM–7 PM · Sat 10 AM–6 PM',
    paymentNote: 'Online booking via Square',
    bookingUrl: SHOP_LINKS.bookAmeet,
    services: [
      {
        id: 'ameet-adult-cut',
        name: 'Adult Haircut (Ages 13+)',
        price: 75,
        durationMinutes: 45,
        durationLabel: '45 min',
        bookingUrl: SHOP_LINKS.bookAmeet,
      },
      {
        id: 'ameet-adult-beard',
        name: 'Adult Haircut With Beard',
        price: 90,
        durationMinutes: 60,
        durationLabel: '1 hr',
        bookingUrl: SHOP_LINKS.bookAmeet,
      },
      {
        id: 'ameet-kids-cut',
        name: 'Kids Haircut (Ages 12 & Below)',
        price: 65,
        durationMinutes: 45,
        durationLabel: '45 min',
        bookingUrl: SHOP_LINKS.bookAmeet,
      },
      {
        id: 'ameet-beard-trim',
        name: 'Beard Trim / Line up',
        price: 50,
        durationMinutes: 30,
        durationLabel: '30 min',
        bookingUrl: SHOP_LINKS.bookAmeet,
      },
    ],
  },
  {
    id: 'josh',
    name: 'Josh Moore',
    role: 'Licensed Barber',
    handle: '@joshtherippper',
    instagramUrl: SHOP_LINKS.joshInstagram,
    portraitUrl: '/assets/opt/josh.webp',
    portraitMobileUrl: '/assets/opt/josh-m.webp',
    portraitAlt:
      'High-resolution portrait of Josh Moore, licensed barber at Steel Blade Barbershop in Livermore',
    bio: 'I was born and raised right here in Downtown Livermore with deep local roots and a relaxed chair presence. I specialize in modern textured cuts, longer scissor styles, and traditional hot-lather straight-razor shaves.',
    specialty: 'Modern & Longer Styles · All Textures · Wet Shaves',
    availability: 'By Appointment · Live Schedule Online',
    paymentNote: 'Cash preferred at the chair',
    bookingUrl: SHOP_LINKS.bookJosh,
    services: [
      {
        id: 'josh-teen-cut',
        name: 'Teen Cut',
        price: 40,
        durationMinutes: 60,
        durationLabel: '1 hr',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-haircut',
        name: 'Haircut',
        price: 50,
        durationMinutes: 60,
        durationLabel: '1 hr',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-head-shave',
        name: 'Full Head Shave',
        price: 50,
        durationMinutes: 60,
        durationLabel: '1 hr',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-face-shave',
        name: 'Full Face Shave',
        price: 60,
        durationMinutes: 60,
        durationLabel: '1 hr',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-cut-beard',
        name: 'Haircut and Beard Trim',
        price: 65,
        durationMinutes: 90,
        durationLabel: '1 hr 30 min',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-head-shave-beard',
        name: 'Full Head Shave and Beard Trim',
        price: 70,
        durationMinutes: 90,
        durationLabel: '1 hr 30 min',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-full-face-cut',
        name: 'Full Face Shave and Haircut',
        price: 90,
        durationMinutes: 105,
        durationLabel: '1 hr 45 min',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
      {
        id: 'josh-beard-trim',
        name: 'Beard Trim',
        price: 30,
        durationMinutes: 30,
        durationLabel: '30 min',
        bookingUrl: SHOP_LINKS.bookJosh,
      },
    ],
  },
];

export function computeCatalogEstimate(
  barber: BarberCatalogEntry,
  selectedIds: string[]
): { count: number; totalPrice: number; totalMinutes: number } {
  let count = 0;
  let totalPrice = 0;
  let totalMinutes = 0;

  for (const svc of barber.services) {
    if (!selectedIds.includes(svc.id)) continue;
    count += 1;
    totalPrice += svc.price;
    totalMinutes += svc.durationMinutes;
  }

  return { count, totalPrice, totalMinutes };
}
