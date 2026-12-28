import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WALKTHROUGH_KEYFRAMES,
  WALKTHROUGH_STOPS,
} from '../config/walkthroughMedia';
import {
  BARBER_CATALOG,
  computeCatalogEstimate,
} from '../config/barberCatalog';
import {
  computeContainFrameRect,
  computeCoverDrawRect,
  computeFrameBlendStates,
  computeSettleTargetProgress,
  getChairBookingOpacity,
  getOpeningHeroOpacity,
} from './walkthroughMath';

test('walkthrough stops span [0, 1] continuously with 6 real-photo FPV scenes and zero floor plan cutaway', () => {
  assert.equal(WALKTHROUGH_STOPS.length, 6);
  assert.equal(WALKTHROUGH_STOPS[0].range[0], 0);
  assert.equal(WALKTHROUGH_STOPS[1].id, 'barber-floor');
  assert.ok(WALKTHROUGH_STOPS[WALKTHROUGH_STOPS.length - 1].range[1] >= 1);
  for (let i = 1; i < WALKTHROUGH_STOPS.length; i++) {
    assert.equal(
      WALKTHROUGH_STOPS[i].range[0],
      WALKTHROUGH_STOPS[i - 1].range[1]
    );
  }
  assert.ok(!WALKTHROUGH_KEYFRAMES.some((kf) => kf.id === 'kf-cutaway'));
});

test('keyframes cover [0, 1] continuously with smooth non-zero opacity at every scroll point', () => {
  assert.equal(WALKTHROUGH_KEYFRAMES.length, 6);
  for (let step = 0; step <= 100; step++) {
    const p = step / 100;
    const states = computeFrameBlendStates(p, WALKTHROUGH_KEYFRAMES);
    const total = states.reduce((acc, s) => acc + s.opacity, 0);
    assert.ok(
      total > 0.75,
      `Expected continuous frame coverage at p=${p}, got sum=${total}`
    );
  }
});

test('opening hero fades out cleanly and chair booking CTA fades in at the final stop', () => {
  assert.equal(getOpeningHeroOpacity(0), 1);
  assert.equal(getOpeningHeroOpacity(0.15), 0);
  assert.equal(getChairBookingOpacity(0.5), 0);
  assert.equal(getChairBookingOpacity(1.0), 1);
});

test('computeSettleTargetProgress leaves clean slide plateaus alone and bounces out of crossfades', () => {
  // Resting cleanly on every anchor should return null
  for (const stop of WALKTHROUGH_STOPS) {
    assert.equal(
      computeSettleTargetProgress(stop.jumpProgress, 0, WALKTHROUGH_KEYFRAMES),
      null
    );
  }

  // Stuck right in the crossfade between exterior (0.0) and main floor (0.27)
  assert.equal(
    computeSettleTargetProgress(0.18, 1, WALKTHROUGH_KEYFRAMES),
    0.27
  );
  assert.equal(
    computeSettleTargetProgress(0.18, -1, WALKTHROUGH_KEYFRAMES),
    0.0
  );

  // Neutral direction chooses nearest anchor
  assert.equal(
    computeSettleTargetProgress(0.2, 0, WALKTHROUGH_KEYFRAMES),
    0.27
  );
  assert.equal(
    computeSettleTargetProgress(0.13, 0, WALKTHROUGH_KEYFRAMES),
    0.0
  );

  // Crossfade between waiting (0.45) and walkway (0.62)
  assert.equal(
    computeSettleTargetProgress(0.54, 1, WALKTHROUGH_KEYFRAMES),
    0.62
  );
  assert.equal(
    computeSettleTargetProgress(0.54, -1, WALKTHROUGH_KEYFRAMES),
    0.45
  );
});

test('computeCoverDrawRect always covers full canvas dimensions with zero black bars', () => {
  const rect = computeCoverDrawRect(1440, 900, 1376, 768, 1.04, 0, 0, 0.5, 0.5);
  assert.ok(rect.dw >= 1440);
  assert.ok(rect.dh >= 900);
  assert.ok(rect.dx <= 0);
  assert.ok(rect.dy <= 0);
});

test('computeContainFrameRect preserves full horizontal scene width on portrait phones', () => {
  const rect = computeContainFrameRect(390, 844, 1440, 804, 1.0, 0, 0.45);
  assert.equal(Math.round(rect.dw), 390);
  assert.equal(Math.round(rect.dx), 0);
  assert.ok(rect.dh > 210 && rect.dh < 225);
  assert.ok(rect.dy > 200 && rect.dy + rect.dh < 600);
});

test('BARBER_CATALOG matches exact verified menus for Ameet (4 services) and Josh (8 services)', () => {
  assert.equal(BARBER_CATALOG.length, 2);
  const [ameet, josh] = BARBER_CATALOG;
  assert.equal(ameet.services.length, 4);
  assert.deepEqual(
    ameet.services.map((s) => [s.name, s.price, s.durationMinutes]),
    [
      ['Adult Haircut (Ages 13+)', 75, 45],
      ['Adult Haircut With Beard', 90, 60],
      ['Kids Haircut (Ages 12 & Below)', 65, 45],
      ['Beard Trim / Line up', 50, 30],
    ]
  );

  assert.equal(josh.services.length, 8);
  assert.deepEqual(
    josh.services.map((s) => [s.name, s.price, s.durationMinutes]),
    [
      ['Teen Cut', 40, 60],
      ['Haircut', 50, 60],
      ['Full Head Shave', 50, 60],
      ['Full Face Shave', 60, 60],
      ['Haircut and Beard Trim', 65, 90],
      ['Full Head Shave and Beard Trim', 70, 90],
      ['Full Face Shave and Haircut', 90, 105],
      ['Beard Trim', 30, 30],
    ]
  );

  for (const barber of BARBER_CATALOG) {
    for (const svc of barber.services) {
      assert.ok(svc.price > 0);
      assert.ok(svc.durationMinutes > 0);
      assert.ok(svc.bookingUrl.startsWith('https://'));
    }
  }
});

test('computeCatalogEstimate accurately sums multi-hour prices and durations', () => {
  const josh = BARBER_CATALOG[1];
  const est = computeCatalogEstimate(josh, [
    'josh-full-face-cut',
    'josh-beard-trim',
  ]);
  assert.equal(est.count, 2);
  assert.equal(est.totalPrice, 120);
  assert.equal(est.totalMinutes, 135);
});
