import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Productos } from './productos';

describe('Productos', () => {
  let component: Productos;
  let fixture: ComponentFixture<Productos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Productos],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(Productos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render product cards', () => {
    expect(component).toBeTruthy();
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-producto-card');
    expect(cards.length).toBe(3);
  });

  it('should mark cards with precio > 1000 as destacado', () => {
    const articles = (fixture.nativeElement as HTMLElement).querySelectorAll('article.card');
    expect(articles[0]?.classList.contains('destacado')).toBe(true);
    expect(articles[1]?.classList.contains('destacado')).toBe(true);
    expect(articles[2]?.classList.contains('destacado')).toBe(false);
  });

  it('should track favoritos and unique comparacion ids', () => {
    component.registrarFavorito(1);
    component.registrarFavorito(2);
    expect(component.favoritos()).toBe(2);

    component.registrarComparacion(1);
    component.registrarComparacion(1);
    component.registrarComparacion(3);
    expect(component.comparacion()).toEqual([1, 3]);
  });
});
