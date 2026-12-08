package com.blooddonation.service;

import com.blooddonation.dto.AdminSetupDto;
import com.blooddonation.dto.DonorRegistrationDto;
import com.blooddonation.dto.RecipientRegistrationDto;
import com.blooddonation.entity.Donor;
import com.blooddonation.entity.Role;
import com.blooddonation.entity.User;
import com.blooddonation.repository.DonorRepository;
import com.blooddonation.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DonorRepository donorRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       DonorRepository donorRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.donorRepository = donorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Donor registerDonor(DonorRegistrationDto dto) {
        String normalizedEmail = dto.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email address already exists.");
        }

        User user = new User();
        user.setFullName(dto.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setPhoneNumber(dto.getPhoneNumber().trim());
        user.setRole(Role.DONOR);
        user.setEnabled(true);
        User savedUser = userRepository.save(user);

        Donor donor = new Donor();
        donor.setUser(savedUser);
        donor.setAge(dto.getAge());
        donor.setGender(dto.getGender());
        donor.setBloodGroup(dto.getBloodGroup());
        donor.setCity(dto.getCity().trim());
        donor.setAddress(dto.getAddress().trim());
        donor.setLastDonationDate(dto.getLastDonationDate());
        donor.setAvailable(true);
        return donorRepository.save(donor);
    }

    @Transactional
    public User registerRecipient(RecipientRegistrationDto dto) {
        String normalizedEmail = dto.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email address already exists.");
        }

        User user = new User();
        user.setFullName(dto.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setPhoneNumber(dto.getPhoneNumber().trim());
        user.setRole(Role.RECIPIENT);
        user.setEnabled(true);
        return userRepository.save(user);
    }

    public boolean hasAdminAccount() {
        return userRepository.countByRole(Role.ADMIN) > 0;
    }

    /**
     * One-time initial administrator creation. Locked permanently once an ADMIN exists.
     */
    @Transactional
    public User bootstrapInitialAdmin(AdminSetupDto dto) {
        if (hasAdminAccount()) {
            throw new IllegalStateException("An administrator account is already configured.");
        }
        String normalizedEmail = dto.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email address already exists.");
        }

        User admin = new User();
        admin.setFullName(dto.getFullName().trim());
        admin.setEmail(normalizedEmail);
        admin.setPassword(passwordEncoder.encode(dto.getPassword()));
        admin.setPhoneNumber(dto.getPhoneNumber().trim());
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        return userRepository.save(admin);
    }

    @Transactional(readOnly = true)
    public User findByEmailOrThrow(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));
    }

    @Transactional(readOnly = true)
    public Page<User> searchUsers(Role role, String keyword, Pageable pageable) {
        return userRepository.searchUsers(role, keyword, pageable);
    }
}
