import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { WeatherService } from './weather.service';

describe('WeatherService', () => {
  let service: WeatherService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WeatherService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(WeatherService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  it('should return Lviv name in Ukrainian for Lviv coordinates (TC_10)', () => {
    let resultCity = '';
    service.reverseGeocode(49.838, 24.029, 'uk').subscribe(res => {
      resultCity = res?.city;
    });

    const req = httpTesting.expectOne((r) => r.url.includes('bigdatacloud.net'));
    expect(req.request.url).toContain('localityLanguage=uk');
    req.flush({ city: 'Lviv', locality: 'Lviv' });

    expect(resultCity).toBe('Львів');
  });

  it('should return Lviv name in Ukrainian even when reverse geocode fails for Lviv coordinates (TC_10)', () => {
    let resultCity = '';
    service.reverseGeocode(49.838, 24.029, 'uk').subscribe(res => {
      resultCity = res?.city;
    });

    const req = httpTesting.expectOne((r) => r.url.includes('bigdatacloud.net'));
    req.error(new ProgressEvent('Network error'));

    expect(resultCity).toBe('Львів');
  });

  it('should fallback to direct Open-Meteo with resolved name Львів for Lviv coordinates (TC_10)', () => {
    let resolvedCity = '';
    service.directGetWeatherByCoordinates(49.838, 24.029, 'Current Location').subscribe(res => {
      resolvedCity = res.cityName;
    });

    const weatherReq = httpTesting.expectOne(r => r.url.includes('api.open-meteo.com/v1/forecast'));
    weatherReq.flush({
      current: { temperature_2m: 12, apparent_temperature: 11, relative_humidity_2m: 60, wind_speed_10m: 10, is_day: 1, weather_code: 1 },
      daily: { temperature_2m_max: [15], temperature_2m_min: [8], uv_index_max: [3] }
    });

    const aqReq = httpTesting.expectOne(r => r.url.includes('air-quality-api.open-meteo.com'));
    aqReq.flush({ current: { us_aqi: 30 } });

    expect(resolvedCity).toBe('Львів');
  });
});
