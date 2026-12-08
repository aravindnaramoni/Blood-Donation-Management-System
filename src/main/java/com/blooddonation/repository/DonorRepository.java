package com.blooddonation.repository;

import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.Donor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface DonorRepository extends JpaRepository<Donor, Long> {

    Optional<Donor> findByUserId(Long userId);

    Optional<Donor> findByUserEmailIgnoreCase(String email);

    long countByAvailableTrue();

    @Query("SELECT d FROM Donor d JOIN d.user u WHERE " +
           "(:bloodGroup IS NULL OR d.bloodGroup = :bloodGroup) AND " +
           "(:city IS NULL OR :city = '' OR LOWER(d.city) LIKE LOWER(CONCAT('%', :city, '%'))) AND " +
           "(:keyword IS NULL OR :keyword = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(d.city) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:availableOnly = false OR d.available = true) " +
           "ORDER BY d.available DESC, d.updatedAt DESC")
    Page<Donor> searchDonors(@Param("bloodGroup") BloodGroup bloodGroup,
                             @Param("city") String city,
                             @Param("keyword") String keyword,
                             @Param("availableOnly") boolean availableOnly,
                             Pageable pageable);
}
