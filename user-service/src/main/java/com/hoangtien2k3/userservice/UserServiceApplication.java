package com.hoangtien2k3.userservice;

import com.hoangtien2k3.userservice.model.entity.Role;
import com.hoangtien2k3.userservice.model.entity.RoleName;
import com.hoangtien2k3.userservice.repository.RoleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import java.util.Arrays;

@SpringBootApplication(scanBasePackages = "com.hoangtien2k3")
public class UserServiceApplication {

	private static final Logger logger = LoggerFactory.getLogger(UserServiceApplication.class);

	public static void main(String[] args) {
		SpringApplication.run(UserServiceApplication.class, args);
	}

	@Bean
	public CommandLineRunner initializeRoles(RoleRepository roleRepository) {
		return args -> {
			try {
				logger.info("========== Starting Role Initialization ==========");
				
				// Initialize default roles if they don't exist
				Arrays.asList(
					RoleName.USER,
					RoleName.PM,
					RoleName.ADMIN
				).forEach(roleName -> {
					try {
						if (roleRepository.findByName(roleName).isEmpty()) {
							Role role = new Role();
							role.name(roleName);  // Fluent setter from Lombok
							Role savedRole = roleRepository.save(role);
							logger.info("✅ Created role: {} with ID: {}", roleName, savedRole.id());
						} else {
							logger.info("ℹ️  Role already exists: {}", roleName);
						}
					} catch (Exception e) {
						logger.error("❌ Error creating role {}: {}", roleName, e.getMessage(), e);
					}
				});
				
				logger.info("========== Role Initialization Completed ==========");
			} catch (Exception e) {
				logger.error("❌ Error during role initialization: {}", e.getMessage(), e);
			}
		};
	}

}
