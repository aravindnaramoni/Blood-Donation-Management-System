package com.blooddonation.entity;

public enum Role {
    ADMIN("Administrator"),
    DONOR("Blood Donor"),
    RECIPIENT("Recipient");

    private final String displayName;

    Role(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
