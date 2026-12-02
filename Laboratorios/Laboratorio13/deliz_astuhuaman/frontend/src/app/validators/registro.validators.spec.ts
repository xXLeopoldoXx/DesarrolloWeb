import { FormControl, FormGroup } from '@angular/forms';
import {
  dominioCorreoValidator,
  edadMinimaValidator,
  passwordsIgualesValidator
} from './registro.validators';

describe('registro.validators', () => {
  describe('edadMinimaValidator', () => {
    const validator = edadMinimaValidator(18);

    it('permite valores vacíos para que required los gestione', () => {
      expect(validator(new FormControl(null))).toBeNull();
      expect(validator(new FormControl(''))).toBeNull();
    });

    it('retorna error edadMinima si es menor a 18 o no numérico', () => {
      expect(validator(new FormControl(17))).toEqual({
        edadMinima: { minima: 18, actual: 17 }
      });
      expect(validator(new FormControl('abc'))).toEqual({
        edadMinima: { minima: 18, actual: 'abc' }
      });
    });

    it('acepta edades iguales o mayores a 18', () => {
      expect(validator(new FormControl(18))).toBeNull();
      expect(validator(new FormControl(25))).toBeNull();
    });
  });

  describe('dominioCorreoValidator', () => {
    const validator = dominioCorreoValidator('universidad.edu.pe');

    it('permite vacío para delegar en Validators.required', () => {
      expect(validator(new FormControl(''))).toBeNull();
    });

    it('rechaza dominios distintos con dominioInvalido', () => {
      expect(validator(new FormControl('ana@gmail.com'))).toEqual({ dominioInvalido: true });
      expect(validator(new FormControl('ana@sub.universidad.edu.pe'))).toEqual({
        dominioInvalido: true
      });
    });

    it('acepta el dominio @universidad.edu.pe sin distinguir mayúsculas', () => {
      expect(validator(new FormControl('ana@universidad.edu.pe'))).toBeNull();
      expect(validator(new FormControl('ANA@UNIVERSIDAD.EDU.PE'))).toBeNull();
    });
  });

  describe('passwordsIgualesValidator', () => {
    it('retorna null si algún campo está vacío o si coinciden', () => {
      const grupoVacio = new FormGroup(
        {
          password: new FormControl(''),
          confirmarPassword: new FormControl('')
        },
        { validators: passwordsIgualesValidator }
      );
      expect(grupoVacio.errors).toBeNull();

      const grupoIgual = new FormGroup(
        {
          password: new FormControl('Clave123'),
          confirmarPassword: new FormControl('Clave123')
        },
        { validators: passwordsIgualesValidator }
      );
      expect(grupoIgual.errors).toBeNull();
    });

    it('retorna passwordsNoCoinciden cuando no coinciden', () => {
      const grupoDistinto = new FormGroup(
        {
          password: new FormControl('Clave123'),
          confirmarPassword: new FormControl('Otra4567')
        },
        { validators: passwordsIgualesValidator }
      );
      expect(grupoDistinto.errors).toEqual({ passwordsNoCoinciden: true });
    });
  });
});
