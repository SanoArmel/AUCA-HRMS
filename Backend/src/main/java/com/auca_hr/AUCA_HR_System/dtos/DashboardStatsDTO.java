package com.auca_hr.AUCA_HR_System.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatsDTO {
    private String title;
    private Integer value;
    private Integer total;
    private Double percentage;
    private String trend;
    private String bgColor;
    private String icon;
}