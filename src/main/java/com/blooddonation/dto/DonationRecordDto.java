package com.blooddonation.dto;

import jakarta.validation.constraints.*;
import org.springframework.format.annotation.DateTimeFormat;
import java.time.LocalDate;

public class DonationRecordDto {

    @NotNull(message = "Please select a donor")
    private Long donorId;

    private Long requestId;

    @NotNull(message = "Units donated is required")
    @Min(value = 1, message = "Minimum 1 unit")
    @Max(value = 5, message = "Maximum 5 units per record")
    private Integer unitsDonated = 1;

    @NotNull(message = "Donation date is required")
    @PastOrPresent(message = "Donation date cannot be in the future")
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private LocalDate donationDate = LocalDate.now();

    @NotBlank(message = "Donation center is required")
    @Size(max = 160)
    private String donationCenter;

    @Size(max = 500)
    private String notes;

    public Long getDonorId() { return donorId; }
    public void setDonorId(Long donorId) { this.donorId = donorId; }

    public Long getRequestId() { return requestId; }
    public void setRequestId(Long requestId) { this.requestId = requestId; }

    public Integer getUnitsDonated() { return unitsDonated; }
    public void setUnitsDonated(Integer unitsDonated) { this.unitsDonated = unitsDonated; }

    public LocalDate getDonationDate() { return donationDate; }
    public void setDonationDate(LocalDate donationDate) { this.donationDate = donationDate; }

    public String getDonationCenter() { return donationCenter; }
    public void setDonationCenter(String donationCenter) { this.donationCenter = donationCenter; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
