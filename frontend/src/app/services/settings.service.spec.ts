import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { SettingsService, AppSettings } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  const STORAGE_KEY = 'weatherapp_settings';

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [SettingsService]
    });
    service = TestBed.inject(SettingsService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should load default settings when localStorage is empty', () => {
    const settings = service.settings();
    expect(settings.temperatureUnit).toBe('celsius');
    expect(settings.theme).toBe('dark');
    expect(settings.language).toBe('uk');
    expect(settings.defaultCity).toBe('Lviv');
  });

  it('should correctly convert Celsius to Fahrenheit for TC_14 (0 °C = 32 °F)', () => {
    service.setTemperatureUnit('celsius');
    expect(service.formatTemp(0)).toBe('0');
    expect(service.formatTemp(25)).toBe('25');

    service.setTemperatureUnit('fahrenheit');
    expect(service.formatTemp(0)).toBe('32');
    expect(service.formatTemp(100)).toBe('212');
    expect(service.formatTemp(-40)).toBe('-40');
  });

  it('should handle corrupted JSON in localStorage by recovering defaults and rewriting valid JSON for TC_17', () => {
    localStorage.setItem(STORAGE_KEY, '{invalid-broken-json');

    // Create a new instance to trigger loadSettings()
    const newService = new SettingsService();
    const settings = newService.settings();

    // Application does not crash and restores defaults in memory
    expect(settings.temperatureUnit).toBe('celsius');
    expect(settings.defaultCity).toBe('Lviv');

    // Corrupted localStorage record is fixed with valid default JSON
    const stored = localStorage.getItem(STORAGE_KEY);
    expect(stored).not.toBeNull();
    const parsed = JSON.parse(stored!);
    expect(parsed.defaultCity).toBe('Lviv');
    expect(parsed.temperatureUnit).toBe('celsius');
  });

  it('should handle invalid data structure in localStorage by resetting to defaults for TC_17', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([1, 2, 3])); // array instead of object

    const newService = new SettingsService();
    expect(newService.settings().theme).toBe('dark');

    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(stored!);
    expect(parsed.theme).toBe('dark');
  });

  it('should persist settings changes across reload for TC_15 & TC_16', () => {
    service.setTheme('light');
    service.setLanguage('en');
    service.setTemperatureUnit('fahrenheit');

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored.theme).toBe('light');
    expect(stored.language).toBe('en');
    expect(stored.temperatureUnit).toBe('fahrenheit');

    const reloaded = new SettingsService();
    expect(reloaded.settings().theme).toBe('light');
    expect(reloaded.settings().language).toBe('en');
    expect(reloaded.settings().temperatureUnit).toBe('fahrenheit');
  });
});
