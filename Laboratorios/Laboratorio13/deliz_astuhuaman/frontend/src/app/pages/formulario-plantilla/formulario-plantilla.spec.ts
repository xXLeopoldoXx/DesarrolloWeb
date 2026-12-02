import { TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';

import { FormularioPlantillaComponent } from './formulario-plantilla';

describe('FormularioPlantillaComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioPlantillaComponent]
    }).compileComponents();
  });

  it('debe inicializarse con tipo consulta y sin aceptar tratamiento de datos', () => {
    const fixture = TestBed.createComponent(FormularioPlantillaComponent);
    const component = fixture.componentInstance;
    expect(component.modelo.tipo).toBe('consulta');
    expect(component.modelo.acepta).toBe(false);
    expect(component.mensajeExito).toBe('');
  });

  it('no debe establecer mensajeExito si el formulario es inválido', async () => {
    const fixture = TestBed.createComponent(FormularioPlantillaComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    const formDebug = fixture.debugElement.children[0].query(el => el.name === 'form');
    const ngForm = formDebug.injector.get(NgForm);

    component.enviar(ngForm);

    expect(ngForm.invalid).toBe(true);
    expect(component.mensajeExito).toBe('');
  });

  it('debe limpiar el modelo y el mensaje de éxito', async () => {
    const fixture = TestBed.createComponent(FormularioPlantillaComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    component.modelo.nombre = 'Ana Pérez';
    component.mensajeExito = 'Enviado';

    const formDebug = fixture.debugElement.children[0].query(el => el.name === 'form');
    const ngForm = formDebug.injector.get(NgForm);

    component.limpiar(ngForm);

    expect(component.modelo.nombre).toBe('');
    expect(component.modelo.tipo).toBe('consulta');
    expect(component.mensajeExito).toBe('');
  });
});
