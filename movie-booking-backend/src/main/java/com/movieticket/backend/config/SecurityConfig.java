package com.movieticket.backend.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import java.util.List;

import com.movieticket.backend.service.JwtService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
        public FilterRegistrationBean<JwtAuthenticationFilter>
                jwtAuthenticationFilterRegistration(
                        JwtAuthenticationFilter filter) {

            FilterRegistrationBean<JwtAuthenticationFilter> registration =
                    new FilterRegistrationBean<>(filter);

            // Register this filter only inside Spring Security.
            registration.setEnabled(false);

            return registration;
        }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter(
            JwtService jwtService,
            UserDetailsService userDetailsService) {

        return new JwtAuthenticationFilter(
                jwtService,
                userDetailsService
        );
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter)
            throws Exception {

        http
            .cors(Customizer.withDefaults())

            .csrf(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // Allow browser preflight requests
                .requestMatchers(HttpMethod.OPTIONS, "/**")
                .permitAll()

                // Public authentication endpoints
                .requestMatchers("/api/auth/**")
                .permitAll()

                // Public movie browsing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/movies/**"
                ).permitAll()

                // Public cinema browsing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/cinemas/**"
                ).permitAll()

                // Public screen and seat browsing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/screens/**"
                ).permitAll()

                // Public showtime browsing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/showtimes/**"
                ).permitAll()

                // Admin-only movie management
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/movies",
                    "/api/movies/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/movies/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/movies/**"
                ).hasRole("ADMIN")

                // Admin-only cinema management
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/cinemas/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/cinemas/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/cinemas/**"
                ).hasRole("ADMIN")

                // Admin-only screen and seat management
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/screens/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/screens/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/screens/**"
                ).hasRole("ADMIN")

                // Admin-only showtime management
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/showtimes/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/showtimes/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/showtimes/**"
                ).hasRole("ADMIN")

                // All remaining endpoints require authentication
                // Customer-only booking endpoints
                .requestMatchers("/api/bookings", "/api/bookings/**")
                .hasRole("CUSTOMER")

                // All remaining endpoints require authentication
                .anyRequest().authenticated()
            )

            .httpBasic(AbstractHttpConfigurer::disable)

            .formLogin(AbstractHttpConfigurer::disable)

            .logout(AbstractHttpConfigurer::disable)

            // JWT authentication filter
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    // BCrypt password encryption
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // React frontend CORS configuration
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
            List.of("Authorization", "Content-Type")
        );

        configuration.setExposedHeaders(
            List.of("Authorization")
        );

        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
            "/**",
            configuration
        );

        return source;
    }
}
