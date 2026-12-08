package com.blooddonation.service;

import com.blooddonation.entity.*;
import com.blooddonation.repository.DonorRepository;
import com.blooddonation.repository.NotificationRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final DonorRepository donorRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               DonorRepository donorRepository) {
        this.notificationRepository = notificationRepository;
        this.donorRepository = donorRepository;
    }

    @Transactional
    public Notification createNotification(User user,
                                           BloodRequest request,
                                           NotificationType type,
                                           String title,
                                           String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setBloodRequest(request);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void notifyMatchingDonorsOnRequest(BloodRequest request, Donor preferredDonor) {
        if (preferredDonor != null) {
            createNotification(
                    preferredDonor.getUser(),
                    request,
                    NotificationType.BLOOD_REQUEST_CREATED,
                    "Direct Blood Request (" + request.getBloodGroup().getLabel() + ")",
                    request.getRecipient().getFullName() + " requested " + request.getUnitsRequired()
                            + " unit(s) for " + request.getHospitalName() + " (" + request.getHospitalCity()
                            + "). Urgency: " + request.getUrgency().getLabel() + "."
            );
            return;
        }

        List<Donor> matchingDonors = donorRepository.searchDonors(
                request.getBloodGroup(),
                null,
                null,
                true,
                PageRequest.of(0, 50)
        ).getContent();

        for (Donor donor : matchingDonors) {
            createNotification(
                    donor.getUser(),
                    request,
                    NotificationType.BLOOD_REQUEST_CREATED,
                    "Urgent " + request.getBloodGroup().getLabel() + " Request in " + request.getHospitalCity(),
                    request.getHospitalName() + " needs " + request.getUnitsRequired() + " unit(s) of "
                            + request.getBloodGroup().getLabel() + " blood (" + request.getUrgency().getLabel()
                            + "). Open Blood Requests to pledge your donation."
            );
        }
    }

    @Transactional
    public void notifyRecipientOnDonorResponse(BloodRequest request, Donor donor, boolean accepted, String note) {
        String noteSuffix = (note != null && !note.isBlank()) ? " Note: " + note.trim() : "";
        if (accepted) {
            createNotification(
                    request.getRecipient(),
                    request,
                    NotificationType.DONOR_PLEDGED,
                    "Donor Pledged for Request #" + request.getId(),
                    donor.getUser().getFullName() + " (" + donor.getBloodGroup().getLabel() + ", "
                            + donor.getCity() + ") has accepted and pledged to donate for "
                            + request.getPatientName() + "." + noteSuffix
            );
        } else {
            createNotification(
                    request.getRecipient(),
                    request,
                    NotificationType.DONOR_DECLINED,
                    "Donor Unavailable for Request #" + request.getId(),
                    "A contacted " + donor.getBloodGroup().getLabel()
                            + " donor is currently unavailable. Other matching donors remain notified." + noteSuffix
            );
        }
    }

    @Transactional
    public void notifyOnStatusChange(BloodRequest request, RequestStatus newStatus) {
        createNotification(
                request.getRecipient(),
                request,
                NotificationType.REQUEST_STATUS_UPDATED,
                "Request #" + request.getId() + " is now " + newStatus.getLabel(),
                "Your " + request.getBloodGroup().getLabel() + " request for " + request.getPatientName()
                        + " at " + request.getHospitalName() + " was updated to " + newStatus.getLabel() + "."
        );

        if (request.getPledgedDonor() != null) {
            createNotification(
                    request.getPledgedDonor().getUser(),
                    request,
                    NotificationType.REQUEST_STATUS_UPDATED,
                    "Pledged Request #" + request.getId() + " " + newStatus.getLabel(),
                    "The blood request for " + request.getPatientName() + " at "
                            + request.getHospitalName() + " is now " + newStatus.getLabel() + "."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findTop25ByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        notificationRepository.findByIdAndUserId(notificationId, userId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadForUser(userId);
    }
}
