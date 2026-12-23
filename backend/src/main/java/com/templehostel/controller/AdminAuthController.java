
package com.templehostel.controller;

import com.templehostel.service.AdminAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/auth")
public class AdminAuthController {

    private final AdminAuthService authService;

    public AdminAuthController(AdminAuthService authService) {
        this.authService = authService;
    }

    public record LoginRequest(String passkey) {}

    @PostMapping("/login")
    public Map<String, Object> login(
            @RequestBody LoginRequest request) {

        if (request == null ||
                !authService.verifyPasskey(request.passkey())) {

            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid admin passkey"
            );
        }

        String token = authService.generateToken();

        return Map.of(
                "success", true,
                "message", "Admin login successful",
                "token", token
        );
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(
            @RequestHeader(value = "Authorization", required = false)
            String authorization) {

        if (authorization != null &&
                authorization.startsWith("Bearer ")) {

            String token = authorization.substring(7);
            authService.logout(token);
        }

        return Map.of(
                "success", true,
                "message", "Logged out successfully"
        );
    }
}
