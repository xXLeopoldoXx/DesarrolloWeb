import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Producto } from '../../models/producto';
import { ProductoCard } from './producto-card';

describe('ProductoCard', () => {
  let component: ProductoCard;
  let fixture: ComponentFixture<ProductoCard>;

  const mockProducto: Producto = {
    id: 1,
    nombre: 'Laptop Pro',
    categoria: 'Tecnología',
    precio: 3699,
    descripcion: 'Equipo para desarrollo y productividad.'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductoCard]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('producto', mockProducto);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply destacado class when destacado input is true', async () => {
    fixture.componentRef.setInput('destacado', true);
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector('article.card');
    expect(card?.classList.contains('destacado')).toBe(true);
  });

  it('should emit verDetalle, favorito and agregarComparacion with product id', () => {
    const detalleSpy = vi.fn();
    const favoritoSpy = vi.fn();
    const comparacionSpy = vi.fn();

    component.verDetalle.subscribe(detalleSpy);
    component.favorito.subscribe(favoritoSpy);
    component.agregarComparacion.subscribe(comparacionSpy);

    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    buttons[0]?.click();
    buttons[1]?.click();
    buttons[2]?.click();

    expect(detalleSpy).toHaveBeenCalledWith(1);
    expect(favoritoSpy).toHaveBeenCalledWith(1);
    expect(comparacionSpy).toHaveBeenCalledWith(1);
  });
});
