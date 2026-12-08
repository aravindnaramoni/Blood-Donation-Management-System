package com.blooddonation.service;

import com.blooddonation.dto.DonorProfileUpdateDto;
import com.blooddonation.dto.DonorPublicViewDto;
import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.Donor;
import com.blooddonation.entity.RequestStatus;
import com.blooddonation.entity.User;
import com.blooddonation.repository.BloodRequestRepository;
import com.blooddonation.repository.DonorRepository;
import com.blooddonation.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DonorService {

    private final DonorRepository donorRepository;
    private final UserRepository userRepository;
    private final BloodRequestRepository bloodRequestRepository;

    public DonorService(DonorRepository donorRepository,
                        UserRepository userRepository,
                        BloodRequestRepository bloodRequestRepository) {
        this.donorRepository = donorRepository;
        this.userRepository = userRepository;
        this.bloodRequestRepository = bloodRequestRepository;
    }

    @Transactional(readOnly = true)
    public Donor getByEmailOrThrow(String email) {
        return donorRepository.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Donor profile not found."));
    }

    @Transactional(readOnly = true)
    public Donor getByIdOrThrow(Long id) {
        return donorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Donor record not found."));
    }

    @Transactional(readOnly = true)
    public List<Donor> findAllDonors() {
        return donorRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Page<Donor> searchDonorsAdmin(BloodGroup bloodGroup, String city, String keyword, Pageable pageable) {
        return donorRepository.searchDonors(bloodGroup, city, keyword, false, pageable);
    }

    @Transactional(readOnly = true)
    public Page<DonorPublicViewDto> searchAvailableDonorsForRecipient(User recipient,
                                                                      BloodGroup bloodGroup,
                                                                      String city,
                                                                      Pageable pageable) {
        Page<Donor> donors = donorRepository.searchDonors(bloodGroup, city, null, true, pageable);
        return donors.map(donor -> {
            boolean hasApprovedMatch = bloodRequestRepository.existsByRecipientIdAndBloodGroupAndStatusIn(
                    recipient.getId(),
                    donor.getBloodGroup(),
                    List.of(RequestStatus.APPROVED, RequestStatus.COMPLETED)
            );
            return new DonorPublicViewDto(donor, hasApprovedMatch);
        });
    }

    @Transactional
    public Donor updateProfile(Long donorId, DonorProfileUpdateDto dto) {
        Donor donor = getByIdOrThrow(donorId);
        User user = donor.getUser();
        user.setFullName(dto.getFullName().trim());
        user.setPhoneNumber(dto.getPhoneNumber().trim());
        userRepository.save(user);

        donor.setAge(dto.getAge());
        donor.setGender(dto.getGender());
        donor.setBloodGroup(dto.getBloodGroup());
        donor.setCity(dto.getCity().trim());
        donor.setAddress(dto.getAddress().trim());
        donor.setLastDonationDate(dto.getLastDonationDate());
        donor.setAvailable(dto.isAvailable());
        return donorRepository.save(donor);
    }

    @Transactional
    public boolean toggleAvailability(String donorEmail) {
        Donor donor = getByEmailOrThrow(donorEmail);
        donor.setAvailable(!donor.isAvailable());
        donorRepository.save(donor);
        return donor.isAvailable();
    }

    @Transactional
    public void deleteDonor(Long donorId) {
        Donor donor = getByIdOrThrow(donorId);
        User user = donor.getUser();
        donorRepository.delete(donor);
        if (user != null) {
            userRepository.delete(user);
        }
    }

    public DonorProfileUpdateDto toUpdateDto(Donor donor) {
        DonorProfileUpdateDto dto = new DonorProfileUpdateDto();
        dto.setFullName(donor.getUser().getFullName());
        dto.setPhoneNumber(donor.getUser().getPhoneNumber());
        dto.setAge(donor.getAge());
        dto.setGender(donor.getGender());
        dto.setBloodGroup(donor.getBloodGroup());
        dto.setCity(donor.getCity());
        dto.setAddress(donor.getAddress());
        dto.setLastDonationDate(donor.getLastDonationDate());
        dto.setAvailable(donor.isAvailable());
        return dto;
    }
}
