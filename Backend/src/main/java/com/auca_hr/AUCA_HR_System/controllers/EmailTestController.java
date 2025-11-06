package com.auca_hr.AUCA_HR_System.controllers;

import com.auca_hr.AUCA_HR_System.dtos.SendEmailDto;
import com.auca_hr.AUCA_HR_System.services.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test/email")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class EmailTestController {

    private final EmailService emailService;

    @PostMapping("/test")
    public ResponseEntity<Map<String, Object>> testEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            String toEmail = request.get("to");
            if (toEmail == null || toEmail.trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "Email address is required");
                return ResponseEntity.badRequest().body(response);
            }

            String emailBody = String.format("""
                    <html>
                    <body>
                        <h2>Email Test Successful!</h2>
                        <p>This is a test email from the AUCA HR System.</p>
                        <p>If you received this email, the email configuration is working correctly.</p>
                        <p>Timestamp: %s</p>
                    </body>
                    </html>
                    """, java.time.LocalDateTime.now());

            SendEmailDto emailDto = SendEmailDto.builder()
                    .to(toEmail)
                    .subject("AUCA HR System - Email Test")
                    .body(emailBody)
                    .build();

            emailService.sendEmail(emailDto);

            response.put("success", true);
            response.put("message", "Test email sent successfully to " + toEmail);
            log.info("Test email sent successfully to: {}", toEmail);

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to send test email: " + e.getMessage());
            log.error("Failed to send test email: {}", e.getMessage(), e);
        }

        return ResponseEntity.ok(response);
    }
}
