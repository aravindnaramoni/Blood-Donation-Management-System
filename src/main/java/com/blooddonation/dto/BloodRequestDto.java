package com.blooddonation.dto;

import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.UrgencyLevel;
import jakarta.validation.constraints.*;

public class BloodRequestDto {

    @NotBlank(message = "Patient name is required")
    @Size(max = 120)
    private String patientName;

    @NotNull(message = "Patient age is required")
    @Min(value = 0, message = "Age cannot be negative")
    @Max(value = 120, message = "Please enter a valid age")
    private Integer patientAge;

    @NotBlank(message = "Hospital name is required")
    @Size(max = 160)
    private String hospitalName;

    @NotBlank(message = "Hospital city is required")
    @Size(max = 100)
    private String hospitalCity;

    @NotBlank(message = "Hospital address is required")
    @Size(max = 255)
    private String hospitalAddress;

    @NotBlank(message = "Contact phone number is required")
    @Pattern(regexp = "^[+0-9\\s()-]{7,20}$", message = "Please enter a valid phone number")
    private String contactPhone;

    @NotNull(message = "Required blood group is mandatory")
    private BloodGroup bloodGroup;

    @NotNull(message = "Units required is mandatory")
    @Min(value = 1, message = "At least 1 unit is required")
    @Max(value = 20, message = "Maximum 20 units per request")
    private Integer unitsRequired;

    @NotNull(message = "Urgency level is required")
    private UrgencyLevel urgency = UrgencyLevel.NORMAL;

    @NotBlank(message = "Medical reason is required")
    @Size(max = 500)
    private String reason;

    private Long preferredDonorId;

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public Integer getPatientAge() { return patientAge; }
    public void setPatientAge(Integer patientAge) { this.patientAge = patientAge; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getHospitalCity() { return hospitalCity; }
    public void setHospitalCity(String hospitalCity) { this.hospitalCity = hospitalCity; }

    public String getHospitalAddress() { return hospitalAddress; }
    public void setHospitalAddress(String hospitalAddress) { this.hospitalAddress = hospitalAddress; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public BloodGroup getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(BloodGroup bloodGroup) { this.bloodGroup = bloodGroup; }

    public Integer getUnitsRequired() { return unitsRequired; }
    public void setUnitsRequired(Integer unitsRequired) { this.unitsRequired = unitsRequired; }

    public UrgencyLevel getUrgency() { return urgency; }
    public void setUrgency(UrgencyLevel urgency) { this.urgency = urgency; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public Long getPreferredDonorId() { return preferredDonorId; }
    public void setPreferredDonorId(Long preferredDonorId) { this.preferredDonorId = preferredDonorId; }
}
