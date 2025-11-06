package com.auca_hr.AUCA_HR_System.services;

import java.time.format.DateTimeFormatter;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.auca_hr.AUCA_HR_System.dtos.SendEmailDto;
import com.auca_hr.AUCA_HR_System.entities.LeaveRequest;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;
    private static final String FROM_EMAIL = "gerturde23@gmail.com";
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMMM dd, yyyy");

    public void sendLeaveRequestNotificationToSupervisor(LeaveRequest leaveRequest) {
        if (leaveRequest.getSupervisor() == null || leaveRequest.getSupervisor().getEmail() == null) {
            log.warn("Cannot send email to supervisor - supervisor or email is null for leave request {}",
                    leaveRequest.getId());
            return;
        }

        try {
            String subject = "New Leave Request for Review - " + leaveRequest.getLecturer().getFullNames();
            String body = buildSupervisorNotificationEmail(leaveRequest);

            sendHtmlEmail(leaveRequest.getSupervisor().getEmail(), subject, body);
            log.info("Leave request notification sent to supervisor: {}", leaveRequest.getSupervisor().getEmail());
        } catch (Exception e) {
            log.error("Failed to send leave request notification to supervisor: {}", e.getMessage(), e);
        }
    }

    public void sendLeaveRequestNotificationToHR(LeaveRequest leaveRequest) {
        try {
            String hrEmail = "gerturde23@gmail.com";
            String subject = "New Leave Request - " + leaveRequest.getLecturer().getFullNames();
            String body = buildHRNotificationEmail(leaveRequest);

            sendHtmlEmail(hrEmail, subject, body);
            log.info("Leave request notification sent to HR: {}", hrEmail);
        } catch (Exception e) {
            log.error("Failed to send leave request notification to HR: {}", e.getMessage(), e);
        }
    }

    public void sendSupervisorApprovalNotificationToHR(LeaveRequest leaveRequest) {
        try {
            String hrEmail = "gerturde23@gmail.com";
            String subject = "Leave Request Approved by Supervisor - " + leaveRequest.getLecturer().getFullNames();
            String body = buildSupervisorApprovalToHREmail(leaveRequest);

            sendHtmlEmail(hrEmail, subject, body);
            log.info("Supervisor approval notification sent to HR: {}", hrEmail);
        } catch (Exception e) {
            log.error("Failed to send supervisor approval notification to HR: {}", e.getMessage(), e);
        }
    }

    public void sendLeaveApprovalNotificationToEmployee(LeaveRequest leaveRequest) {
        if (leaveRequest.getLecturer() == null || leaveRequest.getLecturer().getEmail() == null) {
            log.warn("Cannot send email to employee - employee or email is null for leave request {}",
                    leaveRequest.getId());
            return;
        }

        try {
            String subject = "Leave Request Approved - AUCA HR";
            String body = buildEmployeeApprovalEmail(leaveRequest);

            sendHtmlEmail(leaveRequest.getLecturer().getEmail(), subject, body);
            log.info("Leave approval notification sent to employee: {}", leaveRequest.getLecturer().getEmail());
        } catch (Exception e) {
            log.error("Failed to send leave approval notification to employee: {}", e.getMessage(), e);
        }
    }

    public void sendLeaveRejectionNotificationToEmployee(LeaveRequest leaveRequest) {
        if (leaveRequest.getLecturer() == null || leaveRequest.getLecturer().getEmail() == null) {
            log.warn("Cannot send email to employee - employee or email is null for leave request {}",
                    leaveRequest.getId());
            return;
        }

        try {
            String subject = "Leave Request Update - AUCA HR";
            String body = buildEmployeeRejectionEmail(leaveRequest);

            sendHtmlEmail(leaveRequest.getLecturer().getEmail(), subject, body);
            log.info("Leave rejection notification sent to employee: {}", leaveRequest.getLecturer().getEmail());
        } catch (Exception e) {
            log.error("Failed to send leave rejection notification to employee: {}", e.getMessage(), e);
        }
    }

    public void sendSupervisorApprovalNotificationToEmployee(LeaveRequest leaveRequest) {
        if (leaveRequest.getLecturer() == null || leaveRequest.getLecturer().getEmail() == null) {
            log.warn("Cannot send email to employee - employee or email is null for leave request {}",
                    leaveRequest.getId());
            return;
        }

        try {
            String subject = "Leave Request Update - Supervisor Approval";
            String body = buildEmployeeSupervisorApprovalEmail(leaveRequest);

            sendHtmlEmail(leaveRequest.getLecturer().getEmail(), subject, body);
            log.info("Supervisor approval notification sent to employee: {}", leaveRequest.getLecturer().getEmail());
        } catch (Exception e) {
            log.error("Failed to send supervisor approval notification to employee: {}", e.getMessage(), e);
        }
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(FROM_EMAIL);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            // Don't throw the exception to prevent application crashes
            // In production, you might want to queue failed emails for retry
        }
    }

    private String buildSupervisorNotificationEmail(LeaveRequest leaveRequest) {
        return String.format("""
                <html><body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #09498a; color: white; padding: 20px; text-align: center;">
                        <h2>AUCA - Leave Request for Review</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Dear %s,</p>
                        <p>A new leave request requires your review:</p>
                        <div style="background-color: #f9f9f9; padding: 15px; margin: 10px 0;">
                            <p><strong>Employee:</strong> %s</p>
                            <p><strong>Leave Type:</strong> %s</p>
                            <p><strong>Duration:</strong> %s to %s (%d days)</p>
                            <p><strong>Reason:</strong> %s</p>
                        </div>
                        <p>Please log in to the HR system to review this request.</p>
                    </div>
                </div>
                </body></html>
                """,
                leaveRequest.getSupervisor().getFullNames(),
                leaveRequest.getLecturer().getFullNames(),
                leaveRequest.getLeaveType().toString().replace("_", " "),
                leaveRequest.getStartDate().format(DATE_FORMATTER),
                leaveRequest.getEndDate().format(DATE_FORMATTER),
                leaveRequest.getLeaveDuration(),
                leaveRequest.getDescription() != null ? leaveRequest.getDescription() : "Not specified");
    }

    private String buildHRNotificationEmail(LeaveRequest leaveRequest) {
        return String.format("""
                <html><body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #09498a; color: white; padding: 20px; text-align: center;">
                        <h2>AUCA - New Leave Request</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Dear HR Team,</p>
                        <p>A new leave request is ready for review:</p>
                        <div style="background-color: #f9f9f9; padding: 15px; margin: 10px 0;">
                            <p><strong>Employee:</strong> %s</p>
                            <p><strong>Leave Type:</strong> %s</p>
                            <p><strong>Duration:</strong> %s to %s (%d days)</p>
                        </div>
                    </div>
                </div>
                </body></html>
                """,
                leaveRequest.getLecturer().getFullNames(),
                leaveRequest.getLeaveType().toString().replace("_", " "),
                leaveRequest.getStartDate().format(DATE_FORMATTER),
                leaveRequest.getEndDate().format(DATE_FORMATTER),
                leaveRequest.getLeaveDuration());
    }

    private String buildSupervisorApprovalToHREmail(LeaveRequest leaveRequest) {
        return String.format("""
                <html><body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #4caf50; color: white; padding: 20px; text-align: center;">
                        <h2>Leave Request Approved by Supervisor</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>A leave request has been approved by the supervisor:</p>
                        <div style="background-color: #f9f9f9; padding: 15px; margin: 10px 0;">
                            <p><strong>Employee:</strong> %s</p>
                            <p><strong>Approved by:</strong> %s</p>
                            <p><strong>Duration:</strong> %s to %s</p>
                        </div>
                    </div>
                </div>
                </body></html>
                """,
                leaveRequest.getLecturer().getFullNames(),
                leaveRequest.getSupervisor().getFullNames(),
                leaveRequest.getStartDate().format(DATE_FORMATTER),
                leaveRequest.getEndDate().format(DATE_FORMATTER));
    }

    private String buildEmployeeApprovalEmail(LeaveRequest leaveRequest) {
        return String.format("""
                <html><body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #4caf50; color: white; padding: 20px; text-align: center;">
                        <h2>Leave Request Approved!</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Dear %s,</p>
                        <p>Your leave request has been approved.</p>
                        <div style="background-color: #f9f9f9; padding: 15px; margin: 10px 0;">
                            <p><strong>Leave Type:</strong> %s</p>
                            <p><strong>Duration:</strong> %s to %s (%d days)</p>
                            <p><strong>Return Date:</strong> %s</p>
                        </div>
                        <p>You can now download your leave letter from the HR system.</p>
                    </div>
                </div>
                </body></html>
                """,
                leaveRequest.getLecturer().getFullNames(),
                leaveRequest.getLeaveType().toString().replace("_", " "),
                leaveRequest.getStartDate().format(DATE_FORMATTER),
                leaveRequest.getEndDate().format(DATE_FORMATTER),
                leaveRequest.getLeaveDuration(),
                leaveRequest.getEndDate().plusDays(1).format(DATE_FORMATTER));
    }

    private String buildEmployeeRejectionEmail(LeaveRequest leaveRequest) {
        return String.format("""
                <html><body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #f44336; color: white; padding: 20px; text-align: center;">
                        <h2>Leave Request Status Update</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Dear %s,</p>
                        <p>Your leave request has been declined.</p>
                        <div style="background-color: #f9f9f9; padding: 15px; margin: 10px 0;">
                            <p><strong>Leave Type:</strong> %s</p>
                            <p><strong>Requested Dates:</strong> %s to %s</p>
                        </div>
                    </div>
                </div>
                </body></html>
                """,
                leaveRequest.getLecturer().getFullNames(),
                leaveRequest.getLeaveType().toString().replace("_", " "),
                leaveRequest.getStartDate().format(DATE_FORMATTER),
                leaveRequest.getEndDate().format(DATE_FORMATTER));
    }

    private String buildEmployeeSupervisorApprovalEmail(LeaveRequest leaveRequest) {
        return String.format("""
                <html><body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #2196f3; color: white; padding: 20px; text-align: center;">
                        <h2>Leave Request - Supervisor Approval</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Dear %s,</p>
                        <p>Your leave request has been approved by your supervisor and forwarded to HR.</p>
                        <div style="background-color: #f9f9f9; padding: 15px; margin: 10px 0;">
                            <p><strong>Leave Type:</strong> %s</p>
                            <p><strong>Duration:</strong> %s to %s</p>
                            <p><strong>Status:</strong> Awaiting HR Final Approval</p>
                        </div>
                    </div>
                </div>
                </body></html>
                """,
                leaveRequest.getLecturer().getFullNames(),
                leaveRequest.getLeaveType().toString().replace("_", " "),
                leaveRequest.getStartDate().format(DATE_FORMATTER),
                leaveRequest.getEndDate().format(DATE_FORMATTER));
    }

    /**
     * Send email using SendEmailDto
     */
    public void sendEmail(SendEmailDto emailDto) {
        try {
            sendHtmlEmail(emailDto.getTo(), emailDto.getSubject(), emailDto.getBody());
            log.info("Email sent successfully to: {}", emailDto.getTo());
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", emailDto.getTo(), e.getMessage(), e);
        }
    }
}
