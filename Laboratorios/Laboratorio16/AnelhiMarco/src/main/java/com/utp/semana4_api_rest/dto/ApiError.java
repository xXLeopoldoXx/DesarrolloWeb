package com.utp.semana4_api_rest.dto;

import java.time.LocalDateTime;

public record ApiError(String codigo, String mensaje, LocalDateTime fecha) {
}
