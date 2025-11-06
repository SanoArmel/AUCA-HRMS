package com.auca_hr.AUCA_HR_System;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class AucaHrSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(AucaHrSystemApplication.class, args);
	}

}
