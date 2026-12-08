package backend_registro.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.Objects;

public record RegistroRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(min = 3, max = 60,
          message = "El nombre debe tener entre 3 y 60 caracteres")
    String nombre,

    @NotBlank(message = "El DNI es obligatorio")
    @Pattern(regexp = "^\\d{8}$",
             message = "El DNI debe tener 8 dígitos")
    String dni,

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no es válido")
    @Pattern(regexp = "(?i)^.+@utp\\.edu\\.pe$",
             message = "El correo debe pertenecer a @utp.edu.pe")
    String correo,

    @NotNull(message = "La edad es obligatoria")
    @Min(value = 18,
         message = "La edad mínima es de 18 años")
    Integer edad,

    @Pattern(regexp = "^(\\d{9})?$",
             message = "El teléfono debe tener 9 dígitos")
    String telefono,

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 8,
          message = "La contraseña debe tener al menos 8 caracteres")
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*\\d).+$",
             message = "La contraseña debe incluir una mayúscula y un número")
    String password,

    @NotBlank(message = "Debe confirmar la contraseña")
    String confirmarPassword,

    @NotNull(message = "Debe aceptar los términos")
    @AssertTrue(message = "Debe aceptar los términos y condiciones")
    Boolean aceptaTerminos,

    @NotEmpty(message = "Debe registrar al menos una habilidad")
    List<
        @NotBlank(message = "La habilidad es obligatoria")
        @Size(min = 2,
              message = "La habilidad debe tener al menos 2 caracteres")
        String
    > habilidades,

    @NotEmpty(message = "Debe registrar al menos una dirección")
    List<@NotNull @Valid DireccionRequest> direcciones

) {

    @AssertTrue(message = "Las contraseñas no coinciden")
    public boolean isPasswordsIguales() {
        return Objects.equals(password, confirmarPassword);
    }
}