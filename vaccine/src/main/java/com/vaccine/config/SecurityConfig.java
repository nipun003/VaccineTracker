package com.vaccine.config;

import org.springframework.context.annotation.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtFilter jwtFilter) throws Exception {

        http
            .cors(cors -> {}) // ✅ ENABLE CORS (IMPORTANT)
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth

                // 🔓 PUBLIC APIs
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers("/hospital/register").permitAll()
                .requestMatchers("/parent/register").permitAll()

                // 🔐 SECURED APIs
                // Admin dashboard + vaccine logs (at /admin/log/**)
                .requestMatchers("/admin/**").hasAuthority("ROLE_ADMIN")
                // Parent portal
                .requestMatchers("/parent/**").hasAnyAuthority("ROLE_PARENT", "ROLE_ADMIN")
                // Child and vaccine data — both roles need access
                .requestMatchers("/child/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_PARENT")
                .requestMatchers("/vaccine/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_PARENT")
                // Report/certificate endpoints
                .requestMatchers("/report/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_PARENT")

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // ✅ GLOBAL CORS FILTER (REAL FIX)
    @Bean
    public CorsFilter corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowCredentials(true);

        config.setAllowedOrigins(Arrays.asList(
                "http://localhost:3000",
                "http://localhost:3001"
        ));

        config.setAllowedHeaders(Arrays.asList(
                "Origin", "Content-Type", "Accept", "Authorization"
        ));

        config.setAllowedMethods(Arrays.asList(
                "GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"
        ));

        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }

    // 🔐 Password encoder
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 🔐 Authentication manager
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}