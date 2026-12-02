import { TestBed } from '@angular/core/testing';

import { FormularioReactivoComponent } from './formulario-reactivo';

describe('FormularioReactivoComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioReactivoComponent]
    }).compileComponents();
  });

  it('debe iniciar con formulario inválido, una habilidad y una dirección', () => {
    const fixture = TestBed.createComponent(FormularioReactivoComponent);
    const component = fixture.componentInstance;

    expect(component.registroForm.invalid).toBe(true);
    expect(component.habilidades.length).toBe(1);
    expect(component.direcciones.length).toBe(1);
  });

  it('debe agregar y eliminar habilidades respetando el mínimo de una', () => {
    const fixture = TestBed.createComponent(FormularioReactivoComponent);
    const component = fixture.componentInstance;

    component.eliminarHabilidad(0);
    expect(component.habilidades.length).toBe(1);

    component.agregarHabilidad();
    component.agregarHabilidad();
    expect(component.habilidades.length).toBe(3);

    component.eliminarHabilidad(1);
    expect(component.habilidades.length).toBe(2);
  });

  it('debe agregar y eliminar direcciones dinámicas como FormGroup', () => {
    const fixture = TestBed.createComponent(FormularioReactivoComponent);
    const component = fixture.componentInstance;

    component.eliminarDireccion(0);
    expect(component.direcciones.length).toBe(1);

    component.agregarDireccion();
    expect(component.direcciones.length).toBe(2);
    expect(component.direcciones.at(1).controls.departamento).toBeTruthy();
    expect(component.direcciones.at(1).controls.provincia).toBeTruthy();
    expect(component.direcciones.at(1).controls.direccion).toBeTruthy();

    component.eliminarDireccion(1);
    expect(component.direcciones.length).toBe(1);
  });

  it('debe validar DNI, dominio @universidad.edu.pe, edad mínima, contraseñas y enviar', () => {
    const fixture = TestBed.createComponent(FormularioReactivoComponent);
    const component = fixture.componentInstance;

    component.registroForm.patchValue({
      nombre: 'Ana Pérez',
      correo: 'ana@gmail.com',
      dni: '1234',
      edad: 17,
      telefono: '987654321',
      password: 'Password1',
      confirmarPassword: 'Password2',
      aceptaTerminos: true
    });
    component.habilidades.at(0).setValue('Angular');
    component.direcciones.at(0).setValue({
      departamento: 'Lima',
      provincia: 'Lima',
      direccion: 'Av. Universitaria 123'
    });

    expect(component.registroForm.controls.correo.hasError('dominioInvalido')).toBe(true);
    expect(component.registroForm.controls.dni.hasError('pattern')).toBe(true);
    expect(component.registroForm.controls.edad.hasError('edadMinima')).toBe(true);
    expect(component.registroForm.hasError('passwordsNoCoinciden')).toBe(true);

    component.enviar();
    expect(component.mensajeExito).toBe('');

    component.registroForm.patchValue({
      correo: 'ana@universidad.edu.pe',
      dni: '12345678',
      edad: 21,
      confirmarPassword: 'Password1'
    });

    expect(component.registroForm.valid).toBe(true);
    component.enviar();
    expect(component.mensajeExito).toBe('Registro preparado para Ana Pérez.');

    component.agregarHabilidad();
    component.agregarDireccion();
    component.limpiar();

    expect(component.habilidades.length).toBe(1);
    expect(component.direcciones.length).toBe(1);
    expect(component.mensajeExito).toBe('');
  });
});
