package backend_registro.dto;

import jakarta.validation.constraints.NotBlank;

public record DireccionRequest(

    @NotBlank(message = "El departamento es obligatorio")
    String departamento,

    @NotBlank(message = "La provincia es obligatoria")
    String provincia,

    @NotBlank(message = "La dirección es obligatoria")
    String direccion

) {
}