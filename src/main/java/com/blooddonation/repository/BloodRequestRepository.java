package com.blooddonation.repository;

import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.BloodRequest;
import com.blooddonation.entity.RequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface BloodRequestRepository extends JpaRepository<BloodRequest, Long> {

    long countByStatus(RequestStatus status);

    long countByRecipientId(Long recipientId);

    long countByRecipientIdAndStatus(Long recipientId, RequestStatus status);

    boolean existsByRecipientIdAndBloodGroupAndStatusIn(Long recipientId, BloodGroup bloodGroup, List<RequestStatus> statuses);

    @Query("SELECT r FROM BloodRequest r WHERE r.recipient.id = :recipientId " +
           "AND (:status IS NULL OR r.status = :status) " +
           "ORDER BY r.createdAt DESC")
    Page<BloodRequest> findByRecipient(@Param("recipientId") Long recipientId,
                                       @Param("status") RequestStatus status,
                                       Pageable pageable);

    @Query("SELECT r FROM BloodRequest r WHERE " +
           "(:status IS NULL OR r.status = :status) AND " +
           "(:bloodGroup IS NULL OR r.bloodGroup = :bloodGroup) AND " +
           "(:city IS NULL OR :city = '' OR LOWER(r.hospitalCity) LIKE LOWER(CONCAT('%', :city, '%'))) " +
           "ORDER BY CASE WHEN r.urgency = 'CRITICAL' THEN 0 WHEN r.urgency = 'URGENT' THEN 1 ELSE 2 END, r.createdAt DESC")
    Page<BloodRequest> searchRequests(@Param("status") RequestStatus status,
                                      @Param("bloodGroup") BloodGroup bloodGroup,
                                      @Param("city") String city,
                                      Pageable pageable);
}
