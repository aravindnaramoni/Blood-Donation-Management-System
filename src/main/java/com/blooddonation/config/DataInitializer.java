package com.blooddonation.config;

import com.blooddonation.dto.AdminSetupDto;
import com.blooddonation.service.BloodInventoryService;
import com.blooddonation.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final BloodInventoryService bloodInventoryService;
    private final UserService userService;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.name:System Administrator}")
    private String adminName;

    @Value("${app.admin.phone:+1-800-555-0199}")
    private String adminPhone;

    public DataInitializer(BloodInventoryService bloodInventoryService, UserService userService) {
        this.bloodInventoryService = bloodInventoryService;
        this.userService = userService;
    }

    @Override
    public void run(String... args) {
        bloodInventoryService.ensureAllBloodGroupsInitialized();

        if (!userService.hasAdminAccount()) {
            if (adminEmail != null && !adminEmail.isBlank()
                    && adminPassword != null && adminPassword.length() >= 10) {
                AdminSetupDto dto = new AdminSetupDto();
                dto.setFullName(adminName);
                dto.setEmail(adminEmail);
                dto.setPassword(adminPassword);
                dto.setPhoneNumber(adminPhone);
                userService.bootstrapInitialAdmin(dto);
                log.info("Initial administrator account created for {}", adminEmail);
            } else {
                log.info("No administrator account exists yet. Visit /setup/admin once or set APP_ADMIN_EMAIL & APP_ADMIN_PASSWORD.");
            }
        }
    }
}
