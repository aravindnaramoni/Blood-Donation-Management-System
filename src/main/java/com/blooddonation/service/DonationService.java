package com.blooddonation.service;

import com.blooddonation.dto.DonationRecordDto;
import com.blooddonation.entity.BloodRequest;
import com.blooddonation.entity.Donation;
import com.blooddonation.entity.Donor;
import com.blooddonation.entity.RequestStatus;
import com.blooddonation.entity.User;
import com.blooddonation.repository.BloodRequestRepository;
import com.blooddonation.repository.DonationRepository;
import com.blooddonation.repository.DonorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final DonorRepository donorRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final BloodInventoryService bloodInventoryService;

    public DonationService(DonationRepository donationRepository,
                           DonorRepository donorRepository,
                           BloodRequestRepository bloodRequestRepository,
                           BloodInventoryService bloodInventoryService) {
        this.donationRepository = donationRepository;
        this.donorRepository = donorRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.bloodInventoryService = bloodInventoryService;
    }

    @Transactional
    public Donation recordDonation(DonationRecordDto dto, User adminUser) {
        Donor donor = donorRepository.findById(dto.getDonorId())
                .orElseThrow(() -> new IllegalArgumentException("Selected donor was not found."));

        if (!donor.isEligibleByDate()) {
            throw new IllegalStateException("Donor is currently in the 90-day recovery window. Next eligible date: "
                    + donor.getNextEligibleDate());
        }

        Donation donation = new Donation();
        donation.setDonor(donor);
        donation.setBloodGroup(donor.getBloodGroup());
        donation.setUnitsDonated(dto.getUnitsDonated());
        donation.setDonationDate(dto.getDonationDate());
        donation.setDonationCenter(dto.getDonationCenter().trim());
        donation.setNotes(dto.getNotes() != null ? dto.getNotes().trim() : null);
        donation.setRecordedBy(adminUser);

        if (dto.getRequestId() != null) {
            BloodRequest linkedRequest = bloodRequestRepository.findById(dto.getRequestId())
                    .orElseThrow(() -> new IllegalArgumentException("Linked blood request was not found."));
            donation.setBloodRequest(linkedRequest);
            if (linkedRequest.getStatus() == RequestStatus.PENDING || linkedRequest.getStatus() == RequestStatus.APPROVED) {
                linkedRequest.setStatus(RequestStatus.COMPLETED);
                linkedRequest.setReviewedBy(adminUser);
                linkedRequest.setReviewedAt(LocalDateTime.now());
                bloodRequestRepository.save(linkedRequest);
            }
        } else {
            bloodInventoryService.incrementUnits(donor.getBloodGroup(), dto.getUnitsDonated());
        }

        if (donor.getLastDonationDate() == null || dto.getDonationDate().isAfter(donor.getLastDonationDate())) {
            donor.setLastDonationDate(dto.getDonationDate());
            donorRepository.save(donor);
        }

        return donationRepository.save(donation);
    }

    @Transactional(readOnly = true)
    public Page<Donation> getAllDonations(Pageable pageable) {
        return donationRepository.findAllByOrderByDonationDateDescCreatedAtDesc(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Donation> getDonorDonations(Long donorId, Pageable pageable) {
        return donationRepository.findByDonorId(donorId, pageable);
    }

    @Transactional(readOnly = true)
    public long countDonorDonations(Long donorId) {
        return donationRepository.countByDonorId(donorId);
    }

    @Transactional(readOnly = true)
    public long sumDonorUnits(Long donorId) {
        return donationRepository.sumUnitsByDonorId(donorId);
    }
}
