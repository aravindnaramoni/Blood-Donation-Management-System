package com.blooddonation.service;

import com.blooddonation.dto.BloodRequestDto;
import com.blooddonation.entity.*;
import com.blooddonation.repository.BloodRequestRepository;
import com.blooddonation.repository.DonorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class BloodRequestService {

    private final BloodRequestRepository bloodRequestRepository;
    private final BloodInventoryService bloodInventoryService;
    private final NotificationService notificationService;
    private final DonorRepository donorRepository;

    public BloodRequestService(BloodRequestRepository bloodRequestRepository,
                               BloodInventoryService bloodInventoryService,
                               NotificationService notificationService,
                               DonorRepository donorRepository) {
        this.bloodRequestRepository = bloodRequestRepository;
        this.bloodInventoryService = bloodInventoryService;
        this.notificationService = notificationService;
        this.donorRepository = donorRepository;
    }

    @Transactional
    public BloodRequest createRequest(User recipient, BloodRequestDto dto) {
        BloodRequest request = new BloodRequest();
        request.setRecipient(recipient);
        request.setPatientName(dto.getPatientName().trim());
        request.setPatientAge(dto.getPatientAge());
        request.setHospitalName(dto.getHospitalName().trim());
        request.setHospitalCity(dto.getHospitalCity().trim());
        request.setHospitalAddress(dto.getHospitalAddress().trim());
        request.setContactPhone(dto.getContactPhone().trim());
        request.setBloodGroup(dto.getBloodGroup());
        request.setUnitsRequired(dto.getUnitsRequired());
        request.setUrgency(dto.getUrgency());
        request.setReason(dto.getReason().trim());
        request.setStatus(RequestStatus.PENDING);

        BloodRequest saved = bloodRequestRepository.save(request);

        Donor preferredDonor = null;
        if (dto.getPreferredDonorId() != null) {
            preferredDonor = donorRepository.findById(dto.getPreferredDonorId()).orElse(null);
        }
        notificationService.notifyMatchingDonorsOnRequest(saved, preferredDonor);
        return saved;
    }

    @Transactional
    public BloodRequest respondToRequest(Long requestId, Donor donor, boolean accept, String note) {
        BloodRequest request = getByIdOrThrow(requestId);
        if (request.getStatus() == RequestStatus.REJECTED || request.getStatus() == RequestStatus.COMPLETED) {
            throw new IllegalStateException("This blood request is no longer active.");
        }
        if (donor.getBloodGroup() != request.getBloodGroup()) {
            throw new IllegalStateException("Blood group mismatch for this request.");
        }
        if (accept) {
            if (!donor.isEligibleByDate()) {
                throw new IllegalStateException("You are currently in the 90-day recovery window until " + donor.getNextEligibleDate());
            }
            request.setPledgedDonor(donor);
            request.setDonorResponseNote(note != null && !note.isBlank() ? note.trim() : "Confirmed availability for donation");
            request.setPledgedAt(LocalDateTime.now());
            bloodRequestRepository.save(request);
        }
        notificationService.notifyRecipientOnDonorResponse(request, donor, accept, note);
        return request;
    }

    @Transactional(readOnly = true)
    public Page<BloodRequest> getRecipientRequests(Long recipientId, RequestStatus status, Pageable pageable) {
        return bloodRequestRepository.findByRecipient(recipientId, status, pageable);
    }

    @Transactional(readOnly = true)
    public Page<BloodRequest> searchRequests(RequestStatus status, BloodGroup bloodGroup, String city, Pageable pageable) {
        return bloodRequestRepository.searchRequests(status, bloodGroup, city, pageable);
    }

    @Transactional(readOnly = true)
    public BloodRequest getByIdOrThrow(Long id) {
        return bloodRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Blood request not found."));
    }

    @Transactional
    public BloodRequest updateStatus(Long requestId, RequestStatus newStatus, String adminNotes, User adminUser) {
        BloodRequest request = getByIdOrThrow(requestId);
        RequestStatus currentStatus = request.getStatus();

        if (currentStatus == RequestStatus.COMPLETED) {
            throw new IllegalStateException("Completed blood requests cannot be modified.");
        }

        if (newStatus == RequestStatus.COMPLETED && currentStatus != RequestStatus.COMPLETED) {
            bloodInventoryService.deductUnits(request.getBloodGroup(), request.getUnitsRequired());
        }

        request.setStatus(newStatus);
        if (adminNotes != null && !adminNotes.isBlank()) {
            request.setAdminNotes(adminNotes.trim());
        }
        request.setReviewedBy(adminUser);
        request.setReviewedAt(LocalDateTime.now());
        BloodRequest saved = bloodRequestRepository.save(request);
        notificationService.notifyOnStatusChange(saved, newStatus);
        return saved;
    }
}
