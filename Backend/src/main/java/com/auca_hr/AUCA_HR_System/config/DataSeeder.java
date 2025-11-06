package com.auca_hr.AUCA_HR_System.config;

import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.enums.*;
import com.auca_hr.AUCA_HR_System.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;

        @Override
        public void run(String... args) throws Exception {
                log.info("Starting data seeding...");

                // Create only HR user
                createHRUser();

                log.info("Data seeding completed successfully!");
        }

        private void createHRUser() {
                // Create only Kamali as HR user without department dependency
                if (!userRepository.existsByEmail("kamali@auca.ac.rw")) {
                        User user = User.builder()
                                        .fullNames("Kamali")
                                        .email("kamali@auca.ac.rw")
                                        .phoneNumber(generatePhoneNumber())
                                        .dateOfBirth(LocalDate.of(1985, 6, 15))
                                        .gender(Gender.MALE)
                                        .nationalId(generateNationalId())
                                        .nationality("Rwandan")
                                        .contractType(ContractType.PERMANENT)
                                        .maritalStatus(MaritalStatus.SINGLE)
                                        .religion(Religion.CHRISTIAN)
                                        .password(passwordEncoder.encode("password123"))
                                        .workingPosition("HR Manager")
                                        .salary(new BigDecimal("500000"))
                                        .totalAllowances(new BigDecimal("100000"))
                                        .bankAccount("Bank of Kigali")
                                        .accountNumber("1234567890")
                                        .role(UserRole.HR)
                                        .department(null) // No department assignment
                                        .active(true)
                                        .accountNonExpired(true)
                                        .accountNonLocked(true)
                                        .credentialsNonExpired(true)
                                        .build();

                        userRepository.save(user);
                        log.info("Created HR user: Kamali");
                } else {
                        log.info("HR user already exists: kamali@auca.ac.rw");
                }
        }

        private String generatePhoneNumber() {
                // Generate a unique phone number
                String baseNumber = "25078";
                String randomSuffix = String.valueOf((int) (Math.random() * 9000000) + 1000000);
                return baseNumber + randomSuffix;
        }

        private String generateNationalId() {
                // Generate a unique national ID
                String baseId = "1";
                String randomSuffix = String.valueOf((int) (Math.random() * 900000000) + 100000000);
                return baseId + randomSuffix;
        }

}
