import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { ProductoDetalle } from './producto-detalle';

describe('ProductoDetalle', () => {
  async function crearConId(id: string): Promise<ComponentFixture<ProductoDetalle>> {
    await TestBed.configureTestingModule({
      imports: [ProductoDetalle],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id })
            }
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductoDetalle);
    await fixture.whenStable();
    return fixture;
  }

  it('should show product details when id exists', async () => {
    const fixture = await crearConId('1');
    const component = fixture.componentInstance;
    expect(component.producto?.nombre).toBe('Laptop Pro');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Laptop Pro');
  });

  it('should show not found message when id does not exist', async () => {
    const fixture = await crearConId('999');
    const component = fixture.componentInstance;
    expect(component.producto).toBeUndefined();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Producto no encontrado');
  });
});
