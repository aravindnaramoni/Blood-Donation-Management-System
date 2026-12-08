package com.blooddonation.dto;

import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.Donor;
import java.time.LocalDate;

/**
 * Privacy-aware projection of a donor for recipient donor search.
 * Masks direct phone/email/street address unless the viewing recipient has an approved request for the matching blood group.
 */
public class DonorPublicViewDto {
    private final Long donorId;
    private final String displayName;
    private final BloodGroup bloodGroup;
    private final String city;
    private final Integer age;
    private final boolean available;
    private final boolean eligibleByDate;
    private final LocalDate lastDonationDate;
    private final String contactPhone;
    private final boolean contactVisible;

    public DonorPublicViewDto(Donor donor, boolean revealContact) {
        this.donorId = donor.getId();
        this.displayName = donor.getUser().getFullName();
        this.bloodGroup = donor.getBloodGroup();
        this.city = donor.getCity();
        this.age = donor.getAge();
        this.available = donor.isAvailable();
        this.eligibleByDate = donor.isEligibleByDate();
        this.lastDonationDate = donor.getLastDonationDate();
        this.contactVisible = revealContact;
        this.contactPhone = revealContact ? donor.getUser().getPhoneNumber() : "Protected (Approve request to unlock)";
    }

    public Long getDonorId() { return donorId; }
    public String getDisplayName() { return displayName; }
    public BloodGroup getBloodGroup() { return bloodGroup; }
    public String getCity() { return city; }
    public Integer getAge() { return age; }
    public boolean isAvailable() { return available; }
    public boolean isEligibleByDate() { return eligibleByDate; }
    public LocalDate getLastDonationDate() { return lastDonationDate; }
    public String getContactPhone() { return contactPhone; }
    public boolean isContactVisible() { return contactVisible; }
}
