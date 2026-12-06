package com.utp.tienda.dto;

public record TokenResponse(String accessToken, String tokenType, long expiresInSeconds) {
}
