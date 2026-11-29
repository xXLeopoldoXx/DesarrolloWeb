import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductoCard } from './producto-card';
import { PRODUCTOS } from '../../data/productos.mock';

describe('ProductoCard', () => {
  let component: ProductoCard;
  let fixture: ComponentFixture<ProductoCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductoCard]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoCard);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('producto', PRODUCTOS[0]);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the product name', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h2')?.textContent)
      .toContain('Laptop Pro');
  });

  it('should display a featured product', () => {
    fixture.componentRef.setInput('destacado', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.card.destacado'))
      .toBeTruthy();
  });

  it('should emit the product id when requesting details', () => {
    let idRecibido = 0;

    component.verDetalle.subscribe(id => {
      idRecibido = id;
    });

    component.solicitarDetalle();

    expect(idRecibido).toBe(1);
  });

  it('should emit the favorite product id', () => {
    let idRecibido = 0;

    component.favorito.subscribe(id => {
      idRecibido = id;
    });

    component.marcarFavorito();

    expect(idRecibido).toBe(1);
  });

  it('should emit the comparison product id', () => {
    let idRecibido = 0;

    component.agregarComparacion.subscribe(id => {
      idRecibido = id;
    });

    component.comparar();

    expect(idRecibido).toBe(1);
  });
});