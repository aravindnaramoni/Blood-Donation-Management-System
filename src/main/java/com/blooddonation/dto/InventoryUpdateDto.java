package com.blooddonation.dto;

import com.blooddonation.entity.BloodGroup;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class InventoryUpdateDto {

    @NotNull
    private BloodGroup bloodGroup;

    @NotNull(message = "Units available is required")
    @Min(value = 0, message = "Units cannot be negative")
    private Integer unitsAvailable;

    @NotNull(message = "Minimum threshold is required")
    @Min(value = 1, message = "Minimum threshold must be at least 1")
    private Integer minimumThreshold = 5;

    public BloodGroup getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(BloodGroup bloodGroup) { this.bloodGroup = bloodGroup; }

    public Integer getUnitsAvailable() { return unitsAvailable; }
    public void setUnitsAvailable(Integer unitsAvailable) { this.unitsAvailable = unitsAvailable; }

    public Integer getMinimumThreshold() { return minimumThreshold; }
    public void setMinimumThreshold(Integer minimumThreshold) { this.minimumThreshold = minimumThreshold; }
}
