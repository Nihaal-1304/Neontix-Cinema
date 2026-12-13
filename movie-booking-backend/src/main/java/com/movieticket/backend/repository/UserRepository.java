
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find an account using its email
    Optional<User> findByEmailIgnoreCase(String email);

    // Check whether an email is already registered
    boolean existsByEmailIgnoreCase(String email);

}
