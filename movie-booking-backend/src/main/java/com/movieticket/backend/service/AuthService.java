
package com.movieticket.backend.service;

import java.util.Locale;

import com.movieticket.backend.dto.LoginRequest;
import com.movieticket.backend.dto.LoginResponse;
import com.movieticket.backend.dto.RegisterRequest;
import com.movieticket.backend.entity.User;
import com.movieticket.backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.jwt.expiration-ms:86400000}")
    private long jwtExpiration;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Customer registration
    @Transactional
    public LoginResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        User user = new User();

        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPasswordHash(
                passwordEncoder.encode(request.password())
        );
        user.setRole("CUSTOMER");
        user.setEnabled(true);

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser);

        return buildLoginResponse(savedUser, token);
    }

    // Administrator login
    public LoginResponse login(LoginRequest request) {

        return authenticate(request, "ADMIN");
    }

    // Customer login
    public LoginResponse customerLogin(LoginRequest request) {

        return authenticate(request, "CUSTOMER");
    }

    // Shared authentication logic
    private LoginResponse authenticate(
            LoginRequest request,
            String requiredRole) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Invalid email or password"
                        )
                );

        if (!user.isEnabled()) {
            throw new DisabledException("Account is disabled");
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new BadCredentialsException(
                    "Invalid email or password"
            );
        }

        if (!requiredRole.equalsIgnoreCase(user.getRole())) {
            throw new BadCredentialsException(
                    "Invalid email or password"
            );
        }

        String token = jwtService.generateToken(user);

        return buildLoginResponse(user, token);
    }

    // Create login response
    private LoginResponse buildLoginResponse(
            User user,
            String token) {

        return new LoginResponse(
                token,
                "Bearer",
                jwtExpiration,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
