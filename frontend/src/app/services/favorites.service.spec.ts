import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;
  const STORAGE_KEY = 'weatherapp_favorites';

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [FavoritesService]
    });
    service = TestBed.inject(FavoritesService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should add a city to favorites and persist for TC_12', () => {
    service.addFavorite('Kyiv');
    expect(service.isFavorite('Kyiv')).toBe(true);
    expect(service.favorites()).toContain('Kyiv');

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored).toContain('Kyiv');
  });

  it('should remove a city from favorites and update localStorage for TC_13', () => {
    service.addFavorite('Kyiv');
    service.addFavorite('Lviv');

    service.removeFavorite('Kyiv');
    expect(service.isFavorite('Kyiv')).toBe(false);
    expect(service.isFavorite('Lviv')).toBe(true);

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored).not.toContain('Kyiv');
    expect(stored).toContain('Lviv');
  });

  it('should toggle favorite city state correctly', () => {
    const added = service.toggleFavorite('Odesa');
    expect(added).toBe(true);
    expect(service.isFavorite('Odesa')).toBe(true);

    const removed = service.toggleFavorite('Odesa');
    expect(removed).toBe(false);
    expect(service.isFavorite('Odesa')).toBe(false);
  });

  it('should handle corrupted JSON in localStorage by recovering empty list and repairing key for TC_17', () => {
    localStorage.setItem(STORAGE_KEY, '{corrupted-json');

    const newService = new FavoritesService();
    expect(newService.favorites()).toEqual([]);

    const stored = localStorage.getItem(STORAGE_KEY);
    expect(stored).toBe('[]');
  });
});
