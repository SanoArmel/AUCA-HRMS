package com.auca_hr.AUCA_HR_System.controllers;

import com.auca_hr.AUCA_HR_System.dtos.ApiResponse;
import com.auca_hr.AUCA_HR_System.entities.Department;
import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.services.DepartmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class DepartmentController {

    private final DepartmentService departmentService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllDepartments() {
        log.info("Fetching all active departments");
        try {
            List<Department> departments = departmentService.getAllActiveDepartments();
            log.info("Retrieved {} departments from database", departments.size());
            List<Map<String, Object>> departmentList = departments.stream()
                    .map(department -> {
                        Map<String, Object> deptMap = new HashMap<>();
                        deptMap.put("id", department.getId());
                        deptMap.put("name", department.getName());
                        deptMap.put("description", department.getDescription());
                        deptMap.put("active", department.getActive());
                        deptMap.put("createdAt", department.getCreatedAt());
                        deptMap.put("updatedAt", department.getUpdatedAt());

                        // Include head of department information if present
                        if (department.getHeadOfDepartment() != null) {
                            Map<String, Object> headInfo = Map.of(
                                    "id", department.getHeadOfDepartment().getId(),
                                    "fullNames", department.getHeadOfDepartment().getFullNames(),
                                    "email", department.getHeadOfDepartment().getEmail());
                            deptMap.put("headOfDepartment", headInfo);
                        }

                        return deptMap;
                    })
                    .toList();

            ApiResponse<List<Map<String, Object>>> response = new ApiResponse<>(
                    true,
                    "Departments retrieved successfully. Total: " + departmentList.size(),
                    departmentList,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Error fetching departments: {}", e.getMessage());
            ApiResponse<List<Map<String, Object>>> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving departments: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getDepartmentById(@PathVariable Long id) {
        log.info("Fetching department by ID: {}", id);
        return departmentService.getDepartmentById(id)
                .map(department -> {
                    Map<String, Object> response = Map.of(
                            "id", department.getId(),
                            "name", department.getName(),
                            "description", department.getDescription(),
                            "active", department.getActive(),
                            "createdAt", department.getCreatedAt(),
                            "updatedAt", department.getUpdatedAt());
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createDepartment(@RequestBody Map<String, Object> request) {
        log.info("Creating new department with request: {}", request);
        try {
            String name = (String) request.get("name");
            String description = (String) request.get("description");
            Long headOfDepartmentId = request.get("headOfDepartmentId") != null
                    ? Long.valueOf(request.get("headOfDepartmentId").toString())
                    : null;

            if (name == null || name.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Department name is required"));
            }

            Department department = departmentService.createDepartment(name, description, headOfDepartmentId);

            // Return a simplified response to avoid serialization issues
            Map<String, Object> response = Map.of(
                    "id", department.getId(),
                    "name", department.getName(),
                    "description", department.getDescription(),
                    "active", department.getActive(),
                    "createdAt", department.getCreatedAt(),
                    "updatedAt", department.getUpdatedAt());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            log.error("Error creating department: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateDepartment(@PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        log.info("Updating department with ID: {} and request: {}", id, request);
        try {
            String name = (String) request.get("name");
            String description = (String) request.get("description");
            Long headOfDepartmentId = request.get("headOfDepartmentId") != null
                    ? Long.valueOf(request.get("headOfDepartmentId").toString())
                    : null;

            if (name == null || name.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Department name is required"));
            }

            Department department = departmentService.updateDepartment(id, name, description, headOfDepartmentId);

            // Return a simplified response to avoid serialization issues
            Map<String, Object> response = Map.of(
                    "id", department.getId(),
                    "name", department.getName(),
                    "description", department.getDescription(),
                    "active", department.getActive(),
                    "createdAt", department.getCreatedAt(),
                    "updatedAt", department.getUpdatedAt());

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("Error updating department: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartment(@PathVariable Long id) {
        log.info("Deleting department with ID: {}", id);
        try {
            departmentService.deleteDepartment(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            log.error("Error deleting department: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/supervisors")
    public ResponseEntity<List<Map<String, Object>>> getPotentialSupervisors() {
        log.info("Fetching potential supervisors");
        try {
            List<User> supervisors = departmentService.getPotentialSupervisors();
            List<Map<String, Object>> supervisorList = supervisors.stream()
                    .map(supervisor -> {
                        Map<String, Object> supervisorMap = new HashMap<>();
                        supervisorMap.put("id", supervisor.getId());
                        supervisorMap.put("fullNames", supervisor.getFullNames());
                        supervisorMap.put("email", supervisor.getEmail());
                        supervisorMap.put("workingPosition", supervisor.getWorkingPosition());
                        return supervisorMap;
                    })
                    .toList();
            return ResponseEntity.ok(supervisorList);
        } catch (Exception e) {
            log.error("Error fetching potential supervisors: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(List.of());
        }
    }
}
