package com.auca_hr.AUCA_HR_System.controllers;

import com.auca_hr.AUCA_HR_System.dtos.LeaveRequestDTO;
import com.auca_hr.AUCA_HR_System.services.LeaveService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/supervisor/leaves")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class SupervisorController {

    private final LeaveService leaveService;

    @GetMapping("/pending")
    public ResponseEntity<List<LeaveRequestDTO>> getPendingLeaveRequests(Authentication authentication) {
        log.info("Fetching pending leave requests for supervisor: {}", authentication.getName());
        try {
            List<LeaveRequestDTO> requests = leaveService.getLeaveRequestsForSupervisor(authentication.getName());
            return ResponseEntity.ok(requests);
        } catch (RuntimeException e) {
            log.error("Error fetching pending leave requests: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{requestId}/approve")
    public ResponseEntity<LeaveRequestDTO> approveLeaveRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        log.info("Supervisor {} approving leave request {}", authentication.getName(), requestId);
        try {
            String comments = request.get("comments");
            LeaveRequestDTO updatedRequest = leaveService.approveBySupervisor(
                    requestId, authentication.getName(), comments);
            return ResponseEntity.ok(updatedRequest);
        } catch (RuntimeException e) {
            log.error("Error approving leave request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{requestId}/reject")
    public ResponseEntity<LeaveRequestDTO> rejectLeaveRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        log.info("Supervisor {} rejecting leave request {}", authentication.getName(), requestId);
        try {
            String comments = request.get("comments");
            LeaveRequestDTO updatedRequest = leaveService.rejectBySupervisor(
                    requestId, authentication.getName(), comments);
            return ResponseEntity.ok(updatedRequest);
        } catch (RuntimeException e) {
            log.error("Error rejecting leave request: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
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
}

