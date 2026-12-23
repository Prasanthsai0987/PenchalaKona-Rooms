
package com.templehostel.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AdminAuthService {

    @Value("${app.admin-passkey}")
    private String adminPasskey;

    private final ConcurrentHashMap<String, Long> activeTokens =
            new ConcurrentHashMap<>();

    private static final long TOKEN_EXPIRY =
            8 * 60 * 60 * 1000L;

    private final SecureRandom secureRandom = new SecureRandom();

    public boolean verifyPasskey(String enteredPasskey) {
        if (enteredPasskey == null || adminPasskey == null) {
            return false;
        }

        return MessageDigest.isEqual(
                enteredPasskey.getBytes(StandardCharsets.UTF_8),
                adminPasskey.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        activeTokens.put(token, System.currentTimeMillis());

        return token;
    }

    public boolean isValidToken(String token) {
        if (token == null) {
            return false;
        }

        Long createdAt = activeTokens.get(token);

        if (createdAt == null) {
            return false;
        }

        if (System.currentTimeMillis() - createdAt > TOKEN_EXPIRY) {
            activeTokens.remove(token);
            return false;
        }

        return true;
    }

    public void logout(String token) {
        if (token != null) {
            activeTokens.remove(token);
        }
    }
}
