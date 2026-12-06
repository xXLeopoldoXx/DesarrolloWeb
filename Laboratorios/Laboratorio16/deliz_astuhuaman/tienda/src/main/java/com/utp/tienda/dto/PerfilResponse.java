package com.utp.tienda.dto;

import java.util.List;

public record PerfilResponse(String username, List<String> roles) {
}
