package com.coursenexus;

import io.jsonwebtoken.Claims;

public interface JwtTokenService {
    String create(int id, String role);

    Claims parse(String token);
}
