package com.bhodvani.backend.auth.repository;

import com.bhodvani.backend.auth.entity.EmailOtp;
import org.springframework.data.jpa.repository.*;
import org.springframework.transaction.annotation.Transactional;

public interface EmailOtpRepository extends JpaRepository<EmailOtp, String> {
    @Transactional
    @Modifying
    @Query("update EmailOtp o set o.attempts = o.attempts + 1 "
            + "where o.email = ?1 and o.attempts < 5")
    int useAttempt(String email);
}
