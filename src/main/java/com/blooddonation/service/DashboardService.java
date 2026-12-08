package com.blooddonation.service;

import com.blooddonation.dto.DashboardStatsDto;
import com.blooddonation.entity.RequestStatus;
import com.blooddonation.entity.Role;
import com.blooddonation.repository.BloodInventoryRepository;
import com.blooddonation.repository.BloodRequestRepository;
import com.blooddonation.repository.DonationRepository;
import com.blooddonation.repository.DonorRepository;
import com.blooddonation.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final DonorRepository donorRepository;
    private final UserRepository userRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final DonationRepository donationRepository;
    private final BloodInventoryRepository bloodInventoryRepository;

    public DashboardService(DonorRepository donorRepository,
                            UserRepository userRepository,
                            BloodRequestRepository bloodRequestRepository,
                            DonationRepository donationRepository,
                            BloodInventoryRepository bloodInventoryRepository) {
        this.donorRepository = donorRepository;
        this.userRepository = userRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.donationRepository = donationRepository;
        this.bloodInventoryRepository = bloodInventoryRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getSystemStats() {
        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalDonors(donorRepository.count());
        stats.setAvailableDonors(donorRepository.countByAvailableTrue());
        stats.setTotalRecipients(userRepository.countByRole(Role.RECIPIENT));
        stats.setTotalRequests(bloodRequestRepository.count());
        stats.setPendingRequests(bloodRequestRepository.countByStatus(RequestStatus.PENDING));
        stats.setApprovedRequests(bloodRequestRepository.countByStatus(RequestStatus.APPROVED));
        stats.setCompletedDonations(donationRepository.count());
        stats.setTotalUnitsInStock(bloodInventoryRepository.sumTotalUnitsAvailable());
        return stats;
    }
}
