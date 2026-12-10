import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { of } from 'rxjs';

import { Diagnostico } from './diagnostico';
import { IntegracionService } from '../../core/integracion.service';

describe('Diagnostico', () => {

  let component: Diagnostico;
  let fixture: ComponentFixture<Diagnostico>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [Diagnostico],

      providers: [

        provideRouter([]),

        {
          provide: IntegracionService,
          useValue: {

            estado: () => of({
              estado: 'OPERATIVO',
              servicio: 'Tienda UTP API',
              fecha: '2026-10-01'
            })

          }
        }

      ]

    }).compileComponents();

    fixture = TestBed.createComponent(Diagnostico);
    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('debe crear el componente', () => {

    expect(component).toBeTruthy();

  });

  it('debe mostrar el estado operativo', () => {

    expect(component.estado()?.estado).toBe('OPERATIVO');

  });

  it('debe rechazar un formulario invalido', () => {

    component.formulario.patchValue({
      nombre: 'A',
      monto: -10
    });

    expect(component.formulario.invalid).toBe(true);

  });

});