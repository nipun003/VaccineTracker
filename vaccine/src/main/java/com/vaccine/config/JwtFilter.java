package com.vaccine.config;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class JwtFilter extends GenericFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest req = (HttpServletRequest) request;
        String header = req.getHeader("Authorization");

        // ✅ 1. Check header exists and starts with Bearer
        if (header != null && header.startsWith("Bearer ")) {

            String token = header.substring(7);

            try {
                // ✅ 2. Validate token format before parsing
                if (token.split("\\.").length == 3) {

                    String email = jwtUtil.extractEmail(token);
                    String role = jwtUtil.getRole(token);

                    JwtAuthentication auth = new JwtAuthentication(email, role);
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }

            } catch (Exception e) {
                // ✅ 3. Do NOT crash if token is invalid
                // Just ignore and continue
                SecurityContextHolder.clearContext();
            }
        }

        // ✅ 4. Always continue filter chain
        chain.doFilter(request, response);
    }
}