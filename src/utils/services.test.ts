import test from 'node:test';
import assert from 'node:assert/strict';
import { DRONE_TOUR_STOPS, GIFT_CARD_OPTIONS, SERVICES, SHOP_LINKS } from '../data/barbershop';
import {
  buildInquiryMailtoHref,
  calculateEstimatorSummary,
  computeBarberStats,
  formatCurrency,
  formatDuration,
  getDroneStopLocalProgress,
  getDroneTourStopIndex,
  getServicesForBarber,
  removeEntryWithSnapshot,
  restoreEntrySnapshot,
  sortServices,
  validateInquiryForm,
} from './services';

test('formatCurrency formats USD cleanly to two decimals', () => {
  assert.equal(formatCurrency(75), '$75.00');
  assert.equal(formatCurrency(30), '$30.00');
  assert.equal(formatCurrency(140), '$140.00');
});

test('formatDuration converts minutes to barbershop-readable strings', () => {
  assert.equal(formatDuration(0), '0 min');
  assert.equal(formatDuration(30), '30 min');
  assert.equal(formatDuration(45), '45 min');
  assert.equal(formatDuration(60), '1 hr');
  assert.equal(formatDuration(90), '1 hr 30 min');
  assert.equal(formatDuration(105), '1 hr 45 min');
  assert.equal(formatDuration(120), '2 hrs');
});

test('barber service counts match exact menus (4 for Ameet, 8 for Josh)', () => {
  assert.equal(getServicesForBarber(SERVICES, 'ameet').length, 4);
  assert.equal(getServicesForBarber(SERVICES, 'josh').length, 8);
});

test('sortServices orders correctly for recommended, price, and duration', () => {
  const josh = getServicesForBarber(SERVICES, 'josh');
  const byPrice = sortServices(josh, 'price-asc');
  assert.equal(byPrice[0].price, 30);
  assert.equal(byPrice[byPrice.length - 1].price, 90);

  const byDuration = sortServices(josh, 'duration-asc');
  assert.equal(byDuration[0].durationMinutes, 30);
  assert.equal(byDuration[byDuration.length - 1].durationMinutes, 105);

  const byRecommended = sortServices(byPrice, 'recommended');
  assert.equal(byRecommended[0].id, 'josh-haircut');
});

test('calculateEstimatorSummary combines multi-barber totals accurately', () => {
  const ameetCut = SERVICES.find((s) => s.id === 'ameet-adult-cut')!;
  const joshBeard = SERVICES.find((s) => s.id === 'josh-beard-trim')!;
  const summary = calculateEstimatorSummary([
    { instanceId: '1', service: ameetCut },
    { instanceId: '2', service: joshBeard },
  ]);

  assert.equal(summary.count, 2);
  assert.equal(summary.totalPrice, 105);
  assert.equal(summary.formattedPrice, '$105.00');
  assert.equal(summary.totalMinutes, 75);
  assert.equal(summary.formattedDuration, '1 hr 15 min');
  assert.deepEqual(summary.barberIds, ['ameet', 'josh']);
  assert.equal(summary.byBarber.ameet.totalPrice, 75);
  assert.equal(summary.byBarber.josh.totalPrice, 30);
});

test('removeEntryWithSnapshot and restoreEntrySnapshot undo cleanly at exact index', () => {
  const s1 = SERVICES[0];
  const s2 = SERVICES[1];
  const s3 = SERVICES[2];
  const list = [
    { instanceId: 'a', service: s1 },
    { instanceId: 'b', service: s2 },
    { instanceId: 'c', service: s3 },
  ];

  const { nextEntries, snapshot } = removeEntryWithSnapshot(list, 'b');
  assert.equal(nextEntries.length, 2);
  assert.equal(snapshot?.index, 1);
  assert.equal(snapshot?.entry.instanceId, 'b');

  const restored = restoreEntrySnapshot(nextEntries, snapshot!);
  assert.equal(restored.length, 3);
  assert.deepEqual(
    restored.map((e) => e.instanceId),
    ['a', 'b', 'c']
  );

  // Idempotent restore
  const restoredAgain = restoreEntrySnapshot(restored, snapshot!);
  assert.equal(restoredAgain.length, 3);
});

test('computeBarberStats matches Ameet and Josh pricing ranges', () => {
  const ameetStats = computeBarberStats(SERVICES, 'ameet');
  assert.equal(ameetStats.serviceCount, 4);
  assert.equal(ameetStats.minPrice, 50);
  assert.equal(ameetStats.maxPrice, 90);
  assert.equal(ameetStats.minMinutes, 30);
  assert.equal(ameetStats.maxMinutes, 60);

  const joshStats = computeBarberStats(SERVICES, 'josh');
  assert.equal(joshStats.serviceCount, 8);
  assert.equal(joshStats.minPrice, 30);
  assert.equal(joshStats.maxPrice, 90);
  assert.equal(joshStats.minMinutes, 30);
  assert.equal(joshStats.maxMinutes, 105);
});

test('validateInquiryForm catches missing or invalid inputs and accepts valid data', () => {
  const bad = validateInquiryForm({
    name: 'A',
    email: 'not-an-email',
    preferredBarber: 'either',
    message: 'Hi',
  });
  assert.ok(bad.name);
  assert.ok(bad.email);
  assert.ok(bad.message);

  const good = validateInquiryForm({
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    preferredBarber: 'ameet',
    message: 'Question about scheduling a fade and beard trim this Friday.',
  });
  assert.deepEqual(good, {});

  const mailto = buildInquiryMailtoHref({
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    preferredBarber: 'ameet',
    message: 'Question about scheduling a fade.',
  });
  assert.ok(mailto.startsWith('mailto:ameetsingh652@gmail.com?subject='));
});

test('drone tour ranges cover 0..1 continuously in 5 stops and gift card link is configured', () => {
  assert.equal(DRONE_TOUR_STOPS.length, 5);
  const ranges = DRONE_TOUR_STOPS.map((s) => s.range);
  assert.equal(getDroneTourStopIndex(0, ranges), 0);
  assert.equal(getDroneTourStopIndex(0.25, ranges), 1);
  assert.equal(getDroneTourStopIndex(0.5, ranges), 2);
  assert.equal(getDroneTourStopIndex(0.7, ranges), 3);
  assert.equal(getDroneTourStopIndex(0.95, ranges), 4);
  assert.equal(getDroneTourStopIndex(1, ranges), 4);
  assert.equal(getDroneStopLocalProgress(0.5, [0.4, 0.6]), 0.5);
  assert.equal(GIFT_CARD_OPTIONS.length, 6);
  assert.equal(SHOP_LINKS.giftCard, 'https://app.squareup.com/gift/JSZPB8RDGDSZR/order');
});
