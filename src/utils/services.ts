import type { BarberId, ServiceItem } from '../data/barbershop';

export type SortMode = 'recommended' | 'price-asc' | 'duration-asc';

export interface EstimatorEntry {
  instanceId: string;
  service: ServiceItem;
}

export interface RemovedEntrySnapshot {
  entry: EstimatorEntry;
  index: number;
}

export interface EstimatorSummary {
  count: number;
  totalPrice: number;
  totalMinutes: number;
  formattedPrice: string;
  formattedDuration: string;
  barberIds: BarberId[];
  byBarber: Record<BarberId, { count: number; totalPrice: number; totalMinutes: number }>;
}

export interface BarberComparisonStats {
  barberId: BarberId;
  serviceCount: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  minMinutes: number;
  maxMinutes: number;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return hrs === 1 ? '1 hr' : `${hrs} hrs`;
  return `${hrs} hr ${mins} min`;
}

export function sortServices(items: ServiceItem[], mode: SortMode): ServiceItem[] {
  const copy = [...items];
  switch (mode) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price || a.durationMinutes - b.durationMinutes);
    case 'duration-asc':
      return copy.sort((a, b) => a.durationMinutes - b.durationMinutes || a.price - b.price);
    case 'recommended':
    default:
      return copy.sort((a, b) => a.recommendedRank - b.recommendedRank);
  }
}

export function getServicesForBarber(allServices: ServiceItem[], barberId: BarberId): ServiceItem[] {
  return allServices.filter((s) => s.barberId === barberId);
}

export function calculateEstimatorSummary(entries: EstimatorEntry[]): EstimatorSummary {
  const byBarber: Record<BarberId, { count: number; totalPrice: number; totalMinutes: number }> = {
    ameet: { count: 0, totalPrice: 0, totalMinutes: 0 },
    josh: { count: 0, totalPrice: 0, totalMinutes: 0 },
  };

  let totalPrice = 0;
  let totalMinutes = 0;

  for (const entry of entries) {
    const { barberId, price, durationMinutes } = entry.service;
    totalPrice += price;
    totalMinutes += durationMinutes;
    byBarber[barberId].count += 1;
    byBarber[barberId].totalPrice += price;
    byBarber[barberId].totalMinutes += durationMinutes;
  }

  const barberIds: BarberId[] = (['ameet', 'josh'] as BarberId[]).filter(
    (id) => byBarber[id].count > 0
  );

  return {
    count: entries.length,
    totalPrice,
    totalMinutes,
    formattedPrice: formatCurrency(totalPrice),
    formattedDuration: formatDuration(totalMinutes),
    barberIds,
    byBarber,
  };
}

export function removeEntryWithSnapshot(
  entries: EstimatorEntry[],
  instanceId: string
): { nextEntries: EstimatorEntry[]; snapshot: RemovedEntrySnapshot | null } {
  const index = entries.findIndex((item) => item.instanceId === instanceId);
  if (index === -1) {
    return { nextEntries: entries, snapshot: null };
  }
  const entry = entries[index];
  const nextEntries = [...entries.slice(0, index), ...entries.slice(index + 1)];
  return { nextEntries, snapshot: { entry, index } };
}

export function restoreEntrySnapshot(
  entries: EstimatorEntry[],
  snapshot: RemovedEntrySnapshot
): EstimatorEntry[] {
  if (entries.some((item) => item.instanceId === snapshot.entry.instanceId)) {
    return entries;
  }
  const safeIndex = Math.max(0, Math.min(snapshot.index, entries.length));
  return [...entries.slice(0, safeIndex), snapshot.entry, ...entries.slice(safeIndex)];
}

export function computeBarberStats(
  allServices: ServiceItem[],
  barberId: BarberId
): BarberComparisonStats {
  const list = getServicesForBarber(allServices, barberId);
  if (list.length === 0) {
    return {
      barberId,
      serviceCount: 0,
      minPrice: 0,
      maxPrice: 0,
      avgPrice: 0,
      minMinutes: 0,
      maxMinutes: 0,
    };
  }
  const prices = list.map((s) => s.price);
  const durations = list.map((s) => s.durationMinutes);
  const sum = prices.reduce((acc, p) => acc + p, 0);

  return {
    barberId,
    serviceCount: list.length,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    avgPrice: Math.round(sum / list.length),
    minMinutes: Math.min(...durations),
    maxMinutes: Math.max(...durations),
  };
}

export interface InquiryFormData {
  name: string;
  email: string;
  preferredBarber: 'either' | 'ameet' | 'josh';
  message: string;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateInquiryForm(data: InquiryFormData): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};
  const trimmedName = data.name.trim();
  const trimmedEmail = data.email.trim();
  const trimmedMessage = data.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please add a short note (at least 10 characters).';
  }
  return errors;
}

export function buildInquiryMailtoHref(data: InquiryFormData): string {
  const barberLabel =
    data.preferredBarber === 'ameet'
      ? 'Ameet Singh'
      : data.preferredBarber === 'josh'
        ? 'Josh Moore'
        : 'Either Barber';
  const subject = encodeURIComponent(`Steel Blade Barbershop Inquiry — ${barberLabel}`);
  const body = encodeURIComponent(
    `Name: ${data.name.trim()}\nEmail: ${data.email.trim()}\nPreferred Barber: ${barberLabel}\n\n${data.message.trim()}`
  );
  return `mailto:ameetsingh652@gmail.com?subject=${subject}&body=${body}`;
}

export function getDroneTourStopIndex(
  progress: number,
  ranges: [number, number][]
): number {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < ranges.length; i++) {
    const [start, end] = ranges[i];
    if (p >= start && (p < end || i === ranges.length - 1)) {
      return i;
    }
  }
  return Math.max(0, ranges.length - 1);
}

export function getDroneStopLocalProgress(
  progress: number,
  range: [number, number]
): number {
  const [start, end] = range;
  if (end <= start) return 0;
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}
