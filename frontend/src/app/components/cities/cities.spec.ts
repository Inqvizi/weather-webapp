import { TestBed, ComponentFixture } from '@angular/core/testing';
import { signal } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { CitiesComponent } from './cities';
import { FavoritesService } from '../../services/favorites.service';
import { SettingsService } from '../../services/settings.service';
import { WeatherService } from '../../services/weather.service';

describe('CitiesComponent localization (WQ-192)', () => {
  let fixture: ComponentFixture<CitiesComponent>;
  let settings: SettingsService;
  let favorites: ReturnType<typeof signal<string[]>>;
  let weather: { getCurrentWeather: ReturnType<typeof vi.fn>; searchCities: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    localStorage.clear();
    favorites = signal<string[]>([]);
    weather = { getCurrentWeather: vi.fn(() => of(null)), searchCities: vi.fn(() => of([])) };
    await TestBed.configureTestingModule({
      imports: [CitiesComponent],
      providers: [
        { provide: WeatherService, useValue: weather },
        { provide: FavoritesService, useValue: { favorites, addFavorite: vi.fn(), removeFavorite: vi.fn() } },
      ],
    }).compileComponents();
    settings = TestBed.inject(SettingsService);
    settings.setLanguage('uk');
    fixture = TestBed.createComponent(CitiesComponent);
    fixture.detectChanges();
  });

  it('renders the Ukrainian heading and subtitle', () => {
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h2')?.textContent).toContain('Збережені міста');
    expect(page.textContent).toContain('Керуйте збереженими містами та переглядайте актуальну погоду');
    expect(page.textContent).not.toContain('Favorite Cities');
  });

  it('updates the existing view when language changes in either direction', () => {
    settings.setLanguage('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('Favorite Cities');
    expect(fixture.nativeElement.textContent).toContain('Manage your saved cities and check their live weather conditions');
    settings.setLanguage('uk');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('Збережені міста');
  });

  it('translates loading and empty weather states', () => {
    fixture.componentInstance.cityCards.set([{ name: 'Lviv', isLoading: true }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Завантаження погоди...');
    fixture.componentInstance.cityCards.set([{ name: 'Lviv', isLoading: false }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Немає даних');
  });

  it('keeps network error text reactive after a language change', () => {
    favorites.set(['Lviv']);
    weather.getCurrentWeather.mockReturnValue(throwError(() => new Error('offline')));
    fixture.componentInstance.loadFavoritesWeather();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Не вдалося завантажити погоду');
    settings.setLanguage('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Could not load weather');
    expect(fixture.nativeElement.textContent).not.toContain('Не вдалося завантажити погоду');
  });
});
