package com.auca_hr.AUCA_HR_System.dtos;

import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.enums.*;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class UserResponseDTO {
    private Long id;
    private String fullNames;
    private String phoneNumber;
    private LocalDate dateOfBirth;
    private Gender gender;
    private AcademicRank academicRank;
    private String email;
    private String nationalId;
    private String nationality;
    private ContractType contractType;
    private MaritalStatus maritalStatus;
    private Religion religion;
    private String photo;
    private String workingPosition;
    private BigDecimal salary;
    private BigDecimal totalAllowances;
    private String bankAccount;
    private String accountNumber;
    private TprLevel tprLevel;
    private String rssbNumber;
    private UserRole role;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Department information
    private DepartmentInfo department;

    @Data
    @Builder
    public static class DepartmentInfo {
        private Long id;
        private String name;
        private String description;
        private Boolean active;
        private HeadOfDepartmentInfo headOfDepartment;
    }

    @Data
    @Builder
    public static class HeadOfDepartmentInfo {
        private Long id;
        private String fullNames;
        private String email;
    }

    public static UserResponseDTO fromUser(User user) {
        UserResponseDTO.UserResponseDTOBuilder builder = UserResponseDTO.builder()
                .id(user.getId())
                .fullNames(user.getFullNames())
                .phoneNumber(user.getPhoneNumber())
                .dateOfBirth(user.getDateOfBirth())
                .gender(user.getGender())
                .academicRank(user.getAcademicRank())
                .email(user.getEmail())
                .nationalId(user.getNationalId())
                .nationality(user.getNationality())
                .contractType(user.getContractType())
                .maritalStatus(user.getMaritalStatus())
                .religion(user.getReligion())
                .photo(user.getPhoto())
                .workingPosition(user.getWorkingPosition())
                .salary(user.getSalary())
                .totalAllowances(user.getTotalAllowances())
                .bankAccount(user.getBankAccount())
                .accountNumber(user.getAccountNumber())
                .tprLevel(user.getTprLevel())
                .rssbNumber(user.getRssbNumber())
                .role(user.getRole())
                .active(user.getActive())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt());

        // Handle department information
        if (user.getDepartment() != null) {
            DepartmentInfo.DepartmentInfoBuilder deptBuilder = DepartmentInfo.builder()
                    .id(user.getDepartment().getId())
                    .name(user.getDepartment().getName())
                    .description(user.getDepartment().getDescription())
                    .active(user.getDepartment().getActive());

            // Handle head of department information
            if (user.getDepartment().getHeadOfDepartment() != null) {
                deptBuilder.headOfDepartment(HeadOfDepartmentInfo.builder()
                        .id(user.getDepartment().getHeadOfDepartment().getId())
                        .fullNames(user.getDepartment().getHeadOfDepartment().getFullNames())
                        .email(user.getDepartment().getHeadOfDepartment().getEmail())
                        .build());
            }

            builder.department(deptBuilder.build());
        }

        return builder.build();
    }
}
