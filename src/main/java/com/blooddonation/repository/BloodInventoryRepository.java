package com.blooddonation.repository;

import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.BloodInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface BloodInventoryRepository extends JpaRepository<BloodInventory, Long> {

    Optional<BloodInventory> findByBloodGroup(BloodGroup bloodGroup);

    List<BloodInventory> findAllByOrderByBloodGroupAsc();

    @Query("SELECT COALESCE(SUM(b.unitsAvailable), 0) FROM BloodInventory b")
    long sumTotalUnitsAvailable();
}
