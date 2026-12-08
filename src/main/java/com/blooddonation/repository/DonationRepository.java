package com.blooddonation.repository;

import com.blooddonation.entity.Donation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DonationRepository extends JpaRepository<Donation, Long> {

    @Query("SELECT d FROM Donation d WHERE d.donor.id = :donorId ORDER BY d.donationDate DESC, d.createdAt DESC")
    Page<Donation> findByDonorId(@Param("donorId") Long donorId, Pageable pageable);

    long countByDonorId(Long donorId);

    @Query("SELECT COALESCE(SUM(d.unitsDonated), 0) FROM Donation d WHERE d.donor.id = :donorId")
    long sumUnitsByDonorId(@Param("donorId") Long donorId);

    @Query("SELECT COALESCE(SUM(d.unitsDonated), 0) FROM Donation d")
    long sumTotalUnitsDonated();

    Page<Donation> findAllByOrderByDonationDateDescCreatedAtDesc(Pageable pageable);
}
