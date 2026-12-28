export type SkyCondition = 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'rain' | 'storm';
export type TimePhase = 'day' | 'twilight' | 'night';

export interface LivermoreWeatherState {
  condition: SkyCondition;
  timePhase: TimePhase;
  /** 0 = full twilight/night image, 1 = full bright daylight image */
  dayMix: number;
  /** 0..1 darkening over sky & facade for deep night hours */
  nightDarken: number;
  /** 0..1 overcast atmospheric cloud/desaturation layer */
  cloudIntensity: number;
  /** 0..1 soft misty haze for fog/marine layer */
  fogIntensity: number;
  /** 0..1 animated diagonal rain streaks & wet pavement glow */
  rainIntensity: number;
  /** 0..1 extra brooding contrast for thunderstorms */
  stormDarken: number;
  temperatureF: number | null;
  weatherCode: number | null;
  source: 'open-meteo' | 'clock-fallback';
}

export interface OpenMeteoCurrentPayload {
  temperature_2m?: number;
  is_day?: number;
  weather_code?: number;
  cloud_cover?: number;
  precipitation?: number;
  rain?: number;
  showers?: number;
}

const LIVERMORE_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=37.6819&longitude=-121.7680&current=temperature_2m,is_day,weather_code,cloud_cover,precipitation,rain,showers&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function getLivermoreClock(now: Date): { month: number; hourFloat: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);

  const month = Number(parts.find((p) => p.type === 'month')?.value ?? 6);
  let hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 12);
  if (hour === 24) hour = 0;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return { month, hourFloat: hour + minute / 60 };
}

/**
 * Estimates seasonal sunrise/sunset hours in Livermore, CA so dawn, midday,
 * twilight blue-hour, and deep night transition accurately even offline.
 */
function getSeasonalSunWindow(month: number): { sunrise: number; sunset: number } {
  // Sinusoidal approximation peaking near June (month 6) and lowest near Dec (month 12)
  const rad = ((month - 6) / 12) * Math.PI * 2;
  const seasonal = Math.cos(rad); // +1 summer, -1 winter
  return {
    sunrise: 6.45 - seasonal * 0.75, // ~5.7 in summer, ~7.2 in winter
    sunset: 18.75 + seasonal * 1.65, // ~20.4 in summer, ~17.1 in winter
  };
}

export function computeTimeAtmosphere(
  now: Date = new Date(),
  isDayHint?: number
): { timePhase: TimePhase; dayMix: number; nightDarken: number } {
  const { month, hourFloat } = getLivermoreClock(now);
  const { sunrise, sunset } = getSeasonalSunWindow(month);

  // Smooth dawn / dusk twilight transitions (~70 min window)
  const dawnStart = sunrise - 0.6;
  const dawnEnd = sunrise + 0.65;
  const duskStart = sunset - 0.65;
  const duskEnd = sunset + 0.7;

  let timePhase: TimePhase;
  let dayMix: number;
  let nightDarken: number;

  if (hourFloat >= dawnEnd && hourFloat <= duskStart) {
    timePhase = 'day';
    dayMix = 1;
    nightDarken = 0;
  } else if (hourFloat >= dawnStart && hourFloat < dawnEnd) {
    timePhase = 'twilight';
    dayMix = clamp01((hourFloat - dawnStart) / (dawnEnd - dawnStart));
    nightDarken = (1 - dayMix) * 0.28;
  } else if (hourFloat > duskStart && hourFloat <= duskEnd) {
    timePhase = 'twilight';
    dayMix = clamp01(1 - (hourFloat - duskStart) / (duskEnd - duskStart));
    nightDarken = (1 - dayMix) * 0.26;
  } else {
    timePhase = 'night';
    dayMix = 0;
    // Rich night contrast while keeping the storefront clearly lit and inviting
    nightDarken = 0.24;
  }

  // Respect live Open-Meteo is_day flag when clock edge differs slightly
  if (typeof isDayHint === 'number') {
    if (isDayHint === 1 && timePhase === 'night') {
      timePhase = 'twilight';
      dayMix = 0.62;
      nightDarken = 0.08;
    } else if (isDayHint === 0 && timePhase === 'day') {
      timePhase = 'twilight';
      dayMix = 0.2;
      nightDarken = 0.22;
    }
  }

  return { timePhase, dayMix, nightDarken };
}

export function mapWmoCodeToCondition(code: number): {
  condition: SkyCondition;
  cloudIntensity: number;
  fogIntensity: number;
  rainIntensity: number;
  stormDarken: number;
} {
  if (code === 0 || code === 1) {
    return {
      condition: 'clear',
      cloudIntensity: code === 1 ? 0.14 : 0,
      fogIntensity: 0,
      rainIntensity: 0,
      stormDarken: 0,
    };
  }
  if (code === 2) {
    return {
      condition: 'partly-cloudy',
      cloudIntensity: 0.4,
      fogIntensity: 0,
      rainIntensity: 0,
      stormDarken: 0,
    };
  }
  if (code === 3) {
    return {
      condition: 'cloudy',
      cloudIntensity: 0.78,
      fogIntensity: 0.1,
      rainIntensity: 0,
      stormDarken: 0,
    };
  }
  if (code === 45 || code === 48) {
    return {
      condition: 'fog',
      cloudIntensity: 0.85,
      fogIntensity: 0.56,
      rainIntensity: 0,
      stormDarken: 0.08,
    };
  }
  if ((code >= 51 && code <= 57) || code === 61 || code === 80) {
    return {
      condition: 'rain',
      cloudIntensity: 0.86,
      fogIntensity: 0.18,
      rainIntensity: code >= 61 ? 0.62 : 0.42,
      stormDarken: 0.14,
    };
  }
  if (code === 63 || code === 65 || code === 66 || code === 67 || code === 81 || code === 82) {
    return {
      condition: 'rain',
      cloudIntensity: 0.94,
      fogIntensity: 0.22,
      rainIntensity: code === 65 || code === 82 ? 0.95 : 0.78,
      stormDarken: 0.22,
    };
  }
  if (code >= 95) {
    return {
      condition: 'storm',
      cloudIntensity: 1,
      fogIntensity: 0.24,
      rainIntensity: 1,
      stormDarken: 0.34,
    };
  }
  return {
    condition: 'clear',
    cloudIntensity: 0,
    fogIntensity: 0,
    rainIntensity: 0,
    stormDarken: 0,
  };
}

export function getFallbackLivermoreWeather(now: Date = new Date()): LivermoreWeatherState {
  const { timePhase, dayMix, nightDarken } = computeTimeAtmosphere(now);
  return {
    condition: 'clear',
    timePhase,
    dayMix,
    nightDarken,
    cloudIntensity: 0,
    fogIntensity: 0,
    rainIntensity: 0,
    stormDarken: 0,
    temperatureF: null,
    weatherCode: null,
    source: 'clock-fallback',
  };
}

export function resolveLivermoreWeather(
  current: OpenMeteoCurrentPayload,
  now: Date = new Date()
): LivermoreWeatherState {
  const code = typeof current.weather_code === 'number' ? current.weather_code : 0;
  const cloudCover = typeof current.cloud_cover === 'number' ? clamp01(current.cloud_cover / 100) : 0;
  const precip = Math.max(
    current.precipitation ?? 0,
    current.rain ?? 0,
    current.showers ?? 0
  );

  const mapped = mapWmoCodeToCondition(code);
  const cloudIntensity = clamp01(Math.max(mapped.cloudIntensity, cloudCover * 0.85));
  const rainIntensity = clamp01(
    precip > 0.05 ? Math.max(mapped.rainIntensity, Math.min(1, 0.42 + precip * 0.25)) : mapped.rainIntensity
  );

  let condition = mapped.condition;
  if (rainIntensity >= 0.4 && condition !== 'storm') {
    condition = 'rain';
  } else if (cloudIntensity >= 0.65 && condition === 'clear') {
    condition = 'cloudy';
  } else if (cloudIntensity >= 0.32 && condition === 'clear') {
    condition = 'partly-cloudy';
  }

  const time = computeTimeAtmosphere(now, current.is_day);
  // Overcast & rainy daytime stays bright, crisp, and vibrant so the storefront pops
  const weatherDayDamp = Math.max(0.78, 1 - cloudIntensity * 0.12 - rainIntensity * 0.08);

  return {
    condition,
    timePhase: time.timePhase,
    dayMix: clamp01(time.dayMix * weatherDayDamp),
    nightDarken: clamp01(time.nightDarken),
    cloudIntensity,
    fogIntensity: mapped.fogIntensity,
    rainIntensity,
    stormDarken: mapped.stormDarken,
    temperatureF: typeof current.temperature_2m === 'number' ? current.temperature_2m : null,
    weatherCode: code,
    source: 'open-meteo',
  };
}

export async function fetchLivermoreWeather(
  signal?: AbortSignal
): Promise<LivermoreWeatherState> {
  try {
    const res = await fetch(LIVERMORE_WEATHER_URL, {
      method: 'GET',
      cache: 'no-store',
      signal,
    });
    if (!res.ok) return getFallbackLivermoreWeather();
    const json = (await res.json()) as { current?: OpenMeteoCurrentPayload };
    if (!json || !json.current) return getFallbackLivermoreWeather();
    return resolveLivermoreWeather(json.current);
  } catch {
    return getFallbackLivermoreWeather();
  }
}
