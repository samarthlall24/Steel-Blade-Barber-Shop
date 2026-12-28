import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTimeAtmosphere,
  mapWmoCodeToCondition,
  resolveLivermoreWeather,
} from './livermoreWeather.ts';

test('computeTimeAtmosphere maps Livermore midday, twilight, and night accurately', () => {
  // Dec 26 2026: 12:30 PM PST (20:30 UTC) -> full day
  const midday = computeTimeAtmosphere(new Date('2026-12-26T20:30:00Z'));
  assert.equal(midday.timePhase, 'day');
  assert.equal(midday.dayMix, 1);
  assert.equal(midday.nightDarken, 0);

  // Dec 26 2026: 10:45 PM PST (06:45 UTC next day) -> full night
  const night = computeTimeAtmosphere(new Date('2026-12-27T06:45:00Z'));
  assert.equal(night.timePhase, 'night');
  assert.equal(night.dayMix, 0);
  assert.ok(night.nightDarken >= 0.2 && night.nightDarken <= 0.35);

  // Dec 26 2026: 5:05 PM PST (01:05 UTC next day) -> twilight transition
  const dusk = computeTimeAtmosphere(new Date('2026-12-27T01:05:00Z'));
  assert.equal(dusk.timePhase, 'twilight');
  assert.ok(dusk.dayMix > 0 && dusk.dayMix < 1);
});

test('mapWmoCodeToCondition handles clear, cloudy, fog, rain, and storm codes', () => {
  assert.equal(mapWmoCodeToCondition(0).condition, 'clear');
  assert.equal(mapWmoCodeToCondition(3).condition, 'cloudy');
  assert.ok(mapWmoCodeToCondition(3).cloudIntensity >= 0.7);
  assert.equal(mapWmoCodeToCondition(45).condition, 'fog');
  assert.ok(mapWmoCodeToCondition(45).fogIntensity >= 0.5);
  assert.equal(mapWmoCodeToCondition(63).condition, 'rain');
  assert.ok(mapWmoCodeToCondition(63).rainIntensity >= 0.7);
  assert.equal(mapWmoCodeToCondition(95).condition, 'storm');
  assert.equal(mapWmoCodeToCondition(95).rainIntensity, 1);
});

test('resolveLivermoreWeather blends live cloud cover and precipitation accurately', () => {
  // Sunny winter midday in Livermore with heavy clouds & rain override
  const rainyDay = resolveLivermoreWeather(
    {
      weather_code: 63,
      is_day: 1,
      cloud_cover: 95,
      precipitation: 2.1,
      temperature_2m: 54.2,
    },
    new Date('2026-12-26T20:30:00Z')
  );
  assert.equal(rainyDay.source, 'open-meteo');
  assert.equal(rainyDay.condition, 'rain');
  assert.ok(rainyDay.cloudIntensity >= 0.9);
  assert.ok(rainyDay.rainIntensity >= 0.78);
  assert.ok(rainyDay.dayMix >= 0.75 && rainyDay.dayMix <= 0.9);

  // Clear night in Livermore
  const clearNight = resolveLivermoreWeather(
    {
      weather_code: 0,
      is_day: 0,
      cloud_cover: 5,
      precipitation: 0,
      temperature_2m: 44.0,
    },
    new Date('2026-12-27T06:45:00Z')
  );
  assert.equal(clearNight.timePhase, 'night');
  assert.equal(clearNight.dayMix, 0);
  assert.equal(clearNight.rainIntensity, 0);
  assert.ok(clearNight.nightDarken >= 0.2 && clearNight.nightDarken <= 0.35);
});
