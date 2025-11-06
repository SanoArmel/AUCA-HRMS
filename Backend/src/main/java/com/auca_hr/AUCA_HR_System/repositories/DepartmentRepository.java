package com.auca_hr.AUCA_HR_System.repositories;

import com.auca_hr.AUCA_HR_System.entities.Department;
import com.auca_hr.AUCA_HR_System.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {

    List<Department> findByActiveTrue();

    Optional<Department> findByNameAndActiveTrue(String name);

    @Query("SELECT d FROM Department d WHERE d.headOfDepartment = :supervisor AND d.active = true")
    List<Department> findByHeadOfDepartment(User supervisor);

    @Query("SELECT d FROM Department d WHERE d.active = true ORDER BY d.name")
    List<Department> findAllActiveDepartmentsOrderByName();

    boolean existsByNameAndActiveTrue(String name);
}

