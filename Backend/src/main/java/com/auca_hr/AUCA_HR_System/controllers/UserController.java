package com.auca_hr.AUCA_HR_System.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.auca_hr.AUCA_HR_System.dtos.ApiResponse;
import com.auca_hr.AUCA_HR_System.dtos.DashboardStatsDTO;
import com.auca_hr.AUCA_HR_System.dtos.EducationStatsDTO;
import com.auca_hr.AUCA_HR_System.dtos.UserRegistrationDTO;
import com.auca_hr.AUCA_HR_System.dtos.UserResponseDTO;
import com.auca_hr.AUCA_HR_System.dtos.UserUpdateDTO;
import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.enums.UserRole;
import com.auca_hr.AUCA_HR_System.exceptions.DuplicateResourceException;
import com.auca_hr.AUCA_HR_System.exceptions.InvalidFormatException;
import com.auca_hr.AUCA_HR_System.exceptions.ResourceNotFoundException;
import com.auca_hr.AUCA_HR_System.services.UserService;
import com.auca_hr.AUCA_HR_System.utils.FileStorageService;
import com.auca_hr.AUCA_HR_System.utils.JwtUtil;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
@Validated
public class UserController {

    private final UserService userService;
    private final FileStorageService fileStorageService;
    private final JwtUtil jwtUtil;

    @Autowired
    public UserController(UserService userService, FileStorageService fileStorageService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.fileStorageService = fileStorageService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserRegistrationDTO>> searchUsers(
            @RequestParam("q") String query,
            @RequestHeader("Authorization") String authHeader) {

        String token = authHeader.replace("Bearer ", "");
        Long currentUserId = jwtUtil.extractUserId(token);

        List<UserRegistrationDTO> users = userService.searchUsers(query, currentUserId);
        return ResponseEntity.ok(users);
    }

    /**
     * Create a new user
     */

    @PreAuthorize("HR")
    @PostMapping(consumes = { MediaType.APPLICATION_JSON_VALUE, MediaType.MULTIPART_FORM_DATA_VALUE })
    public ResponseEntity<ApiResponse<User>> createUser(@Valid @ModelAttribute UserRegistrationDTO registrationDTO) {
        try {
            User createdUser = userService.createUser(registrationDTO);
            ApiResponse<User> response = new ApiResponse<>(
                    true,
                    "User created successfully",
                    createdUser,
                    HttpStatus.CREATED.value());
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (InvalidFormatException e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "Invalid format: " + e.getMessage(),
                    null,
                    HttpStatus.BAD_REQUEST.value());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        } catch (DuplicateResourceException e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "Duplicate resource: " + e.getMessage(),
                    null,
                    HttpStatus.CONFLICT.value());
            return new ResponseEntity<>(response, HttpStatus.CONFLICT);
        } catch (Exception e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "An error occurred while creating user: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update an existing user
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateDTO updateDTO) {
        try {
            User updatedUser = userService.updateUser(id, updateDTO);
            ApiResponse<User> response = new ApiResponse<>(
                    true,
                    "User updated successfully",
                    updatedUser,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "User not found: " + e.getMessage(),
                    null,
                    HttpStatus.NOT_FOUND.value());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        } catch (InvalidFormatException e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "Invalid format: " + e.getMessage(),
                    null,
                    HttpStatus.BAD_REQUEST.value());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        } catch (DuplicateResourceException e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "Duplicate resource: " + e.getMessage(),
                    null,
                    HttpStatus.CONFLICT.value());
            return new ResponseEntity<>(response, HttpStatus.CONFLICT);
        } catch (Exception e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "An error occurred while updating user: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get user by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponseDTO>> getUserById(@PathVariable Long id) {
        try {
            User user = userService.getUserById(id);
            UserResponseDTO userDTO = UserResponseDTO.fromUser(user);
            ApiResponse<UserResponseDTO> response = new ApiResponse<>(
                    true,
                    "User retrieved successfully",
                    userDTO,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            ApiResponse<UserResponseDTO> response = new ApiResponse<>(
                    false,
                    "User not found: " + e.getMessage(),
                    null,
                    HttpStatus.NOT_FOUND.value());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            ApiResponse<UserResponseDTO> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving user: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get current user profile
     */
    @GetMapping("/profile")
    public ResponseEntity<User> getCurrentUserProfile() {
        try {
            User currentUser = userService.getCurrentUser();
            return ResponseEntity.ok(currentUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Get user by email
     */
    @GetMapping("/email/{email}")
    public ResponseEntity<ApiResponse<User>> getUserByEmail(@PathVariable String email) {
        try {
            User user = userService.getUserByEmail(email);
            ApiResponse<User> response = new ApiResponse<>(
                    true,
                    "User retrieved successfully",
                    user,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "User not found: " + e.getMessage(),
                    null,
                    HttpStatus.NOT_FOUND.value());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            ApiResponse<User> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving user: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get all users with pagination
     */
    @PreAuthorize("HR")
    @GetMapping
    public ResponseEntity<ApiResponse<List<UserResponseDTO>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<User> users = userService.getAllUsers();

            // Convert to DTOs to avoid serialization issues
            List<UserResponseDTO> userDTOs = users.stream()
                    .map(UserResponseDTO::fromUser)
                    .toList();

            // Simple pagination logic
            int totalUsers = userDTOs.size();
            int startIndex = page * size;
            int endIndex = Math.min(startIndex + size, totalUsers);

            List<UserResponseDTO> paginatedUsers = userDTOs.subList(startIndex, endIndex);

            ApiResponse<List<UserResponseDTO>> response = new ApiResponse<>(
                    true,
                    "Users retrieved successfully. Total: " + totalUsers + ", Page: " + page + ", Size: "
                            + paginatedUsers.size(),
                    paginatedUsers,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<List<UserResponseDTO>> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving users: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get users by role
     */
    @GetMapping("/role/{role}")
    public ResponseEntity<ApiResponse<List<User>>> getUsersByRole(@PathVariable UserRole role) {
        try {
            List<User> users = userService.getUsersByRole(role);
            ApiResponse<List<User>> response = new ApiResponse<>(
                    true,
                    "Users retrieved successfully for role: " + role,
                    users,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<List<User>> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving users by role: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Delete user by ID
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            ApiResponse<Void> response = new ApiResponse<>(
                    true,
                    "User deleted successfully",
                    null,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            ApiResponse<Void> response = new ApiResponse<>(
                    false,
                    "User not found: " + e.getMessage(),
                    null,
                    HttpStatus.NOT_FOUND.value());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            ApiResponse<Void> response = new ApiResponse<>(
                    false,
                    "An error occurred while deleting user: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Check if email exists
     */
    @GetMapping("/check-email/{email}")
    public ResponseEntity<ApiResponse<Boolean>> checkEmailExists(@PathVariable String email) {
        try {
            boolean exists = userService.emailExists(email);
            ApiResponse<Boolean> response = new ApiResponse<>(
                    true,
                    "Email existence check completed",
                    exists,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<Boolean> response = new ApiResponse<>(
                    false,
                    "An error occurred while checking email: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Check if national ID exists
     */
    @GetMapping("/check-national-id/{nationalId}")
    public ResponseEntity<ApiResponse<Boolean>> checkNationalIdExists(@PathVariable String nationalId) {
        try {
            boolean exists = userService.nationalIdExists(nationalId);
            ApiResponse<Boolean> response = new ApiResponse<>(
                    true,
                    "National ID existence check completed",
                    exists,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<Boolean> response = new ApiResponse<>(
                    false,
                    "An error occurred while checking national ID: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Check if phone number exists
     */
    @GetMapping("/check-phone/{phoneNumber}")
    public ResponseEntity<ApiResponse<Boolean>> checkPhoneNumberExists(@PathVariable String phoneNumber) {
        try {
            boolean exists = userService.phoneNumberExists(phoneNumber);
            ApiResponse<Boolean> response = new ApiResponse<>(
                    true,
                    "Phone number existence check completed",
                    exists,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<Boolean> response = new ApiResponse<>(
                    false,
                    "An error occurred while checking phone number: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get education statistics for dashboard
     */
    @GetMapping("/dashboard/education-stats")
    public ResponseEntity<ApiResponse<List<EducationStatsDTO>>> getEducationStatistics() {
        try {
            List<EducationStatsDTO> stats = userService.getEducationStatistics();
            ApiResponse<List<EducationStatsDTO>> response = new ApiResponse<>(
                    true,
                    "Education statistics retrieved successfully",
                    stats,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<List<EducationStatsDTO>> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving education statistics: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get dashboard statistics
     */
    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<List<DashboardStatsDTO>>> getDashboardStatistics() {
        try {
            List<DashboardStatsDTO> stats = userService.getDashboardStatistics();
            ApiResponse<List<DashboardStatsDTO>> response = new ApiResponse<>(
                    true,
                    "Dashboard statistics retrieved successfully",
                    stats,
                    HttpStatus.OK.value());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse<List<DashboardStatsDTO>> response = new ApiResponse<>(
                    false,
                    "An error occurred while retrieving dashboard statistics: " + e.getMessage(),
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR.value());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}