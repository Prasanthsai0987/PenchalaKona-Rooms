
package com.templehostel.config;

import com.templehostel.service.AdminAuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AdminAuthInterceptor implements HandlerInterceptor {

    private final AdminAuthService authService;

    public AdminAuthInterceptor(AdminAuthService authService) {
        this.authService = authService;
    }

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler) throws Exception {

        // Allow CORS preflight requests
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        // Check Authorization header
        String authorization = request.getHeader("Authorization");

        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            response.sendError(
                    HttpStatus.UNAUTHORIZED.value(),
                    "Admin authentication required"
            );

            return false;
        }

        // Extract token
        String token = authorization.substring(7);

        // Validate admin token
        if (!authService.isValidToken(token)) {

            response.sendError(
                    HttpStatus.UNAUTHORIZED.value(),
                    "Invalid or expired admin session"
            );

            return false;
        }

        return true;
    }
}
