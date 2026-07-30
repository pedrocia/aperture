package br.com.aperture.controller;

import br.com.aperture.dto.AuthDtos.*;
import br.com.aperture.service.AuthService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService service;

    @PostMapping("/register")
    AuthResponse register(@Valid @RequestBody RegisterRequest r) {
        return service.register(r);
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest r) {
        return service.login(r);
    }

    @SecurityRequirement(name = "bearerAuth")
    @GetMapping("/me")
    UserResponse me(Authentication a) {
        return service.map(service.current(a.getName()));
    }
}