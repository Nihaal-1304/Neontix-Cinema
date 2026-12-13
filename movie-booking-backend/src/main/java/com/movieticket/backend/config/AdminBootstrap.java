
package com.movieticket.backend.config;

import java.util.Locale;
import java.util.Optional;

import com.movieticket.backend.entity.User;
import com.movieticket.backend.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
    name = "app.admin.bootstrap.enabled",
    havingValue = "true"
)
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.bootstrap.name:}")
    private String adminName;

    @Value("${app.admin.bootstrap.email:}")
    private String adminEmail;

    @Value("${app.admin.bootstrap.password:}")
    private String adminPassword;

    public AdminBootstrap(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (adminEmail == null || adminEmail.isBlank()) {
            throw new IllegalStateException(
                "Admin bootstrap email is required."
            );
        }

        String email = adminEmail.trim()
                .toLowerCase(Locale.ROOT);

        Optional<User> existingUser =
                userRepository.findByEmailIgnoreCase(email);

        // Never overwrite an existing account
        if (existingUser.isPresent()) {

            if (!"ADMIN".equalsIgnoreCase(
                    existingUser.get().getRole())) {

                throw new IllegalStateException(
                    "Bootstrap email already belongs to a non-admin account."
                );
            }

            logger.info("Bootstrap admin already exists. No changes made.");
            return;
        }

        // Validate initial admin details
        if (adminName == null || adminName.isBlank()) {
            throw new IllegalStateException(
                "Admin name is required."
            );
        }

        if (adminPassword == null || adminPassword.length() < 12) {
            throw new IllegalStateException(
                "Admin password must contain at least 12 characters."
            );
        }

        // Create administrator account
        User admin = new User();

        admin.setName(adminName.trim());
        admin.setEmail(email);
        admin.setPasswordHash(
            passwordEncoder.encode(adminPassword)
        );
        admin.setRole("ADMIN");
        admin.setEnabled(true);

        userRepository.save(admin);

        logger.info("Initial administrator account created successfully.");
    }
}
