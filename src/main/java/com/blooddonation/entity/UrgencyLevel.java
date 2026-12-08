package com.blooddonation.entity;

public enum UrgencyLevel {
    NORMAL("Normal"),
    URGENT("Urgent"),
    CRITICAL("Critical");

    private final String label;

    UrgencyLevel(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
