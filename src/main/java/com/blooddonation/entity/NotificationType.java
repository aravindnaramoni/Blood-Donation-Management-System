package com.blooddonation.entity;

public enum NotificationType {
    BLOOD_REQUEST_CREATED("New Blood Request"),
    DONOR_PLEDGED("Donor Accepted Request"),
    DONOR_DECLINED("Donor Unavailable"),
    REQUEST_STATUS_UPDATED("Request Status Updated"),
    DONATION_COMPLETED("Donation Completed");

    private final String label;

    NotificationType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
