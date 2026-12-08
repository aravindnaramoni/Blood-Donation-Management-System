package com.blooddonation.service;

import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.BloodInventory;
import com.blooddonation.repository.BloodInventoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BloodInventoryService {

    private final BloodInventoryRepository inventoryRepository;

    public BloodInventoryService(BloodInventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional
    public void ensureAllBloodGroupsInitialized() {
        for (BloodGroup group : BloodGroup.values()) {
            if (inventoryRepository.findByBloodGroup(group).isEmpty()) {
                BloodInventory inv = new BloodInventory();
                inv.setBloodGroup(group);
                inv.setUnitsAvailable(0);
                inv.setMinimumThreshold(5);
                inventoryRepository.save(inv);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<BloodInventory> getAllInventory() {
        return inventoryRepository.findAllByOrderByBloodGroupAsc();
    }

    @Transactional
    public BloodInventory updateStock(BloodGroup bloodGroup, int unitsAvailable, int minimumThreshold) {
        if (unitsAvailable < 0) {
            throw new IllegalArgumentException("Units available cannot be negative.");
        }
        if (minimumThreshold < 1) {
            throw new IllegalArgumentException("Minimum threshold must be at least 1.");
        }
        BloodInventory inventory = inventoryRepository.findByBloodGroup(bloodGroup)
                .orElseGet(() -> {
                    BloodInventory created = new BloodInventory();
                    created.setBloodGroup(bloodGroup);
                    return created;
                });
        inventory.setUnitsAvailable(unitsAvailable);
        inventory.setMinimumThreshold(minimumThreshold);
        return inventoryRepository.save(inventory);
    }

    @Transactional
    public void incrementUnits(BloodGroup bloodGroup, int delta) {
        if (delta <= 0) {
            throw new IllegalArgumentException("Increment units must be positive.");
        }
        BloodInventory inventory = inventoryRepository.findByBloodGroup(bloodGroup)
                .orElseThrow(() -> new IllegalStateException("Inventory entry missing for " + bloodGroup.getLabel()));
        inventory.setUnitsAvailable(inventory.getUnitsAvailable() + delta);
        inventoryRepository.save(inventory);
    }

    @Transactional
    public void deductUnits(BloodGroup bloodGroup, int units) {
        if (units <= 0) {
            throw new IllegalArgumentException("Deducted units must be positive.");
        }
        BloodInventory inventory = inventoryRepository.findByBloodGroup(bloodGroup)
                .orElseThrow(() -> new IllegalStateException("Inventory entry missing for " + bloodGroup.getLabel()));
        if (inventory.getUnitsAvailable() < units) {
            throw new IllegalStateException("Insufficient stock for blood group " + bloodGroup.getLabel()
                    + ". Available: " + inventory.getUnitsAvailable() + ", required: " + units);
        }
        inventory.setUnitsAvailable(inventory.getUnitsAvailable() - units);
        inventoryRepository.save(inventory);
    }
}
