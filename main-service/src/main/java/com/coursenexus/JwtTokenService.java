package com.coursenexus;

import io.jsonwebtoken.Claims;

/** JWT boundary exposed to controllers without leaking its implementation. */
public interface JwtTokenService {
    String create(int id, String role);

    Claims parse(String token);
}
