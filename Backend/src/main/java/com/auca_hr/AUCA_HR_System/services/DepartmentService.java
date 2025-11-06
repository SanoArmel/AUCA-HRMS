package com.auca_hr.AUCA_HR_System.services;

import com.auca_hr.AUCA_HR_System.entities.Department;
import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.enums.UserRole;
import com.auca_hr.AUCA_HR_System.repositories.DepartmentRepository;
import com.auca_hr.AUCA_HR_System.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public List<Department> getAllActiveDepartments() {
        return departmentRepository.findAllActiveDepartmentsOrderByName();
    }

    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id);
    }

    public Department createDepartment(String name, String description, Long headOfDepartmentId) {
        log.info("Creating department: {} with head: {}", name, headOfDepartmentId);

        if (departmentRepository.existsByNameAndActiveTrue(name)) {
            throw new RuntimeException("Department with name '" + name + "' already exists");
        }

        User headOfDepartment = null;
        if (headOfDepartmentId != null) {
            headOfDepartment = userRepository.findById(headOfDepartmentId)
                    .orElseThrow(() -> new RuntimeException("Head of department not found"));

            // Ensure the user can be a supervisor
            if (headOfDepartment.getRole() != UserRole.SUPERVISOR && headOfDepartment.getRole() != UserRole.HR) {
                throw new RuntimeException("Only users with SUPERVISOR or HR role can be head of department");
            }
        }

        Department department = Department.builder()
                .name(name)
                .description(description)
                .headOfDepartment(headOfDepartment)
                .active(true)
                .build();

        return departmentRepository.save(department);
    }

    public Department updateDepartment(Long id, String name, String description, Long headOfDepartmentId) {
        log.info("Updating department: {}", id);

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        if (!department.getName().equals(name) && departmentRepository.existsByNameAndActiveTrue(name)) {
            throw new RuntimeException("Department with name '" + name + "' already exists");
        }

        User headOfDepartment = null;
        if (headOfDepartmentId != null) {
            headOfDepartment = userRepository.findById(headOfDepartmentId)
                    .orElseThrow(() -> new RuntimeException("Head of department not found"));

            if (headOfDepartment.getRole() != UserRole.SUPERVISOR && headOfDepartment.getRole() != UserRole.HR) {
                throw new RuntimeException("Only users with SUPERVISOR or HR role can be head of department");
            }
        }

        department.setName(name);
        department.setDescription(description);
        department.setHeadOfDepartment(headOfDepartment);

        return departmentRepository.save(department);
    }

    public void deleteDepartment(Long id) {
        log.info("Deleting department: {}", id);

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        // Check if department has employees using count query to avoid loading
        // employees
        long employeeCount = userRepository.countByDepartment(department);
        if (employeeCount > 0) {
            throw new RuntimeException("Cannot delete department with assigned employees");
        }

        department.setActive(false);
        departmentRepository.save(department);
    }

    public User getSupervisorForEmployee(User employee) {
        if (employee.getDepartment() != null && employee.getDepartment().getHeadOfDepartment() != null) {
            return employee.getDepartment().getHeadOfDepartment();
        }
        return null;
    }

    public List<User> getPotentialSupervisors() {
        return userRepository.findByRoleInAndActiveTrue(List.of(UserRole.SUPERVISOR, UserRole.HR));
    }
}
