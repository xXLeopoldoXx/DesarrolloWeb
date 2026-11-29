import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProductoDetalle } from './producto-detalle';

describe('ProductoDetalle', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductoDetalle],
      providers: [
        provideRouter([
          {
            path: 'productos/:id',
            component: ProductoDetalle
          }
        ])
      ]
    }).compileComponents();
  });

  it('should create', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl(
      '/productos/1', ProductoDetalle
    );

    expect(component).toBeTruthy();
  });

  it('should find an existing product', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl(
      '/productos/1', ProductoDetalle
    );

    expect(component.producto?.nombre).toBe('Laptop Pro');
  });

  it('should render the product details', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/productos/1', ProductoDetalle
    );

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent)
      .toContain('Laptop Pro');
  });

  it('should display product not found for an invalid id', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl(
      '/productos/999', ProductoDetalle
    );

    expect(component.producto).toBeUndefined();

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent)
      .toContain('Producto no encontrado');
  });
});