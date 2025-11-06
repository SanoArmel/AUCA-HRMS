
package com.auca_hr.AUCA_HR_System.controllers;

import com.auca_hr.AUCA_HR_System.dtos.LeaveRequestDTO;
import com.auca_hr.AUCA_HR_System.entities.LeaveRequest;
import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.services.LeaveService;
import com.auca_hr.AUCA_HR_System.services.PdfService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/leaves")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class LeaveController {

    private final LeaveService leaveService;
    private final PdfService pdfService;

    @PostMapping
    public ResponseEntity<LeaveRequestDTO> submitLeaveRequest(
            @RequestBody LeaveRequestDTO leaveRequestDTO,
            Authentication authentication) {
        log.info("Submitting leave request for lecturer: {}", authentication.getName());
        try {
            LeaveRequestDTO savedRequest = leaveService.submitLeaveRequest(leaveRequestDTO, authentication.getName());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedRequest);
        } catch (RuntimeException e) {
            log.error("Error submitting leave request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<LeaveRequestDTO>> getMyLeaveRequests(Authentication authentication) {
        log.info("Fetching leave requests for lecturer: {}", authentication.getName());
        List<LeaveRequestDTO> requests = leaveService.getLeaveRequestsByLecturer(authentication.getName());
        return ResponseEntity.ok(requests);
    }

    @GetMapping
    public ResponseEntity<List<LeaveRequestDTO>> getAllLeaveRequests() {
        log.info("Fetching all leave requests");
        List<LeaveRequestDTO> requests = leaveService.getAllLeaveRequests();
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<LeaveRequestDTO>> getPendingLeaveRequests() {
        log.info("Fetching pending leave requests");
        List<LeaveRequestDTO> requests = leaveService.getAllPendingLeaveRequests();
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/pending/count")
    public ResponseEntity<Long> getPendingRequestsCount() {
        log.info("Fetching pending requests count");
        long count = leaveService.getPendingRequestsCount();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/{requestId}")
    public ResponseEntity<LeaveRequestDTO> getLeaveRequestById(@PathVariable Long requestId) {
        log.info("Fetching leave request by ID: {}", requestId);
        try {
            LeaveRequestDTO request = leaveService.getLeaveRequestById(requestId);
            return ResponseEntity.ok(request);
        } catch (RuntimeException e) {
            log.error("Leave request not found: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<LeaveRequestDTO>> searchLeaveRequests(@RequestParam String searchTerm) {
        log.info("Searching leave requests with term: {}", searchTerm);
        List<LeaveRequestDTO> requests = leaveService.searchLeaveRequests(searchTerm);
        return ResponseEntity.ok(requests);
    }

    // New HR workflow endpoints
    @GetMapping("/hr/pending")
    public ResponseEntity<List<LeaveRequestDTO>> getLeaveRequestsForHR() {
        log.info("Fetching leave requests for HR review");
        List<LeaveRequestDTO> requests = leaveService.getLeaveRequestsForHR();
        return ResponseEntity.ok(requests);
    }

    @PutMapping("/{requestId}/hr/approve")
    public ResponseEntity<LeaveRequestDTO> finalApproveByHR(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        log.info("HR {} giving final approval to leave request {}", authentication.getName(), requestId);
        try {
            String comments = request.get("comments");
            LeaveRequestDTO approvedRequest = leaveService.finalApproveByHR(requestId, authentication.getName(),
                    comments);
            return ResponseEntity.ok(approvedRequest);
        } catch (RuntimeException e) {
            log.error("Error giving final approval: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{requestId}/hr/reject")
    public ResponseEntity<LeaveRequestDTO> finalRejectByHR(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        log.info("HR {} giving final rejection to leave request {}", authentication.getName(), requestId);
        try {
            String comments = request.get("comments");
            LeaveRequestDTO rejectedRequest = leaveService.finalRejectByHR(requestId, authentication.getName(),
                    comments);
            return ResponseEntity.ok(rejectedRequest);
        } catch (RuntimeException e) {
            log.error("Error giving final rejection: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    // Legacy endpoints - keeping for backward compatibility
    @PutMapping("/{requestId}/approve")
    public ResponseEntity<LeaveRequestDTO> approveLeaveRequest(
            @PathVariable Long requestId,
            @RequestParam(required = false) String comments,
            Authentication authentication) {
        log.info("Approving leave request ID: {} by HR: {}", requestId, authentication.getName());
        try {
            // Use the new final approval method
            LeaveRequestDTO approvedRequest = leaveService.finalApproveByHR(requestId, authentication.getName(),
                    comments);
            return ResponseEntity.ok(approvedRequest);
        } catch (RuntimeException e) {
            log.error("Error approving leave request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{requestId}/reject")
    public ResponseEntity<LeaveRequestDTO> rejectLeaveRequest(
            @PathVariable Long requestId,
            @RequestParam(required = false) String comments,
            Authentication authentication) {
        log.info("Rejecting leave request ID: {} by HR: {}", requestId, authentication.getName());
        try {
            // Use the new final rejection method
            LeaveRequestDTO rejectedRequest = leaveService.finalRejectByHR(requestId, authentication.getName(),
                    comments);
            return ResponseEntity.ok(rejectedRequest);
        } catch (RuntimeException e) {
            log.error("Error rejecting leave request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{requestId}/cancel")
    public ResponseEntity<LeaveRequestDTO> cancelLeaveRequest(
            @PathVariable Long requestId,
            Authentication authentication) {
        log.info("Cancelling leave request ID: {} by lecturer: {}", requestId, authentication.getName());
        try {
            LeaveRequestDTO cancelledRequest = leaveService.cancelLeaveRequest(requestId, authentication.getName());
            return ResponseEntity.ok(cancelledRequest);
        } catch (RuntimeException e) {
            log.error("Error cancelling leave request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    // @GetMapping("/balance")
    // public ResponseEntity<Integer> getLeaveBalance(@RequestParam Long userId,
    // @RequestParam int year) {
    // int balance = leaveService.getRemainingLeaveBalance(userId, year);
    // return ResponseEntity.ok(balance);
    // }
    @GetMapping("/balance")
    public ResponseEntity<Integer> getLeaveBalance(@RequestParam int year,
            Authentication authentication) {
        try {
            log.info("Fetching leave balance for user: {} for year: {}", authentication.getName(), year);

            // // Get user from authentication
            // String username = authentication.getName();
            // User user = userService.findByUsername(username);
            //
            // if (user == null) {
            // log.error("User not found: {}", username);
            // return ResponseEntity.notFound().build();
            // }

            // Call service method - adjust based on your actual method signature
            int balance = leaveService.getRemainingLeaveBalance(authentication.getName(), year);
            return ResponseEntity.ok(balance);

        } catch (RuntimeException e) {
            log.error("Error fetching leave balance: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{requestId}/download-letter")
    public ResponseEntity<byte[]> downloadLeaveLetterPdf(
            @PathVariable Long requestId,
            Authentication authentication) {
        try {
            log.info("Downloading leave letter PDF for request ID: {} by user: {}", requestId,
                    authentication.getName());

            // Get the leave request and verify access
            LeaveRequestDTO leaveRequestDTO = leaveService.getLeaveRequestById(requestId, authentication.getName());

            // Convert DTO to entity for PDF generation (you might need to adjust this based
            // on your service structure)
            LeaveRequest leaveRequest = leaveService.getLeaveRequestEntityById(requestId, authentication.getName());

            // Check if the leave is approved
            if (!leaveRequest.getStatus().toString().equals("APPROVED")) {
                log.warn("Attempted to download letter for non-approved leave request: {}", requestId);
                return ResponseEntity.badRequest().build();
            }

            // Generate PDF
            byte[] pdfBytes = pdfService.generateLeaveLetterPdf(leaveRequest);

            // Set headers for PDF download
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment",
                    String.format("Leave_Letter_%s_%s.pdf",
                            leaveRequest.getLecturer().getFullNames().replace(" ", "_"),
                            leaveRequest.getId()));

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);

        } catch (Exception e) {
            log.error("Error generating leave letter PDF for request {}: {}", requestId, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}