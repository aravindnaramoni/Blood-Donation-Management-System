package com.blooddonation.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "donors", indexes = {
        @Index(name = "idx_donors_blood_group", columnList = "blood_group"),
        @Index(name = "idx_donors_city", columnList = "city"),
        @Index(name = "idx_donors_available", columnList = "available")
})
public class Donor {

    public static final long MIN_DAYS_BETWEEN_DONATIONS = 90L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private Integer age;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(name = "blood_group", nullable = false, length = 20)
    private BloodGroup bloodGroup;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 255)
    private String address;

    @Column(name = "last_donation_date")
    private LocalDate lastDonationDate;

    @Column(nullable = false)
    private boolean available = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    @Transient
    public boolean isEligibleByDate() {
        if (age == null || age < 18 || age > 65) {
            return false;
        }
        if (lastDonationDate == null) {
            return true;
        }
        return ChronoUnit.DAYS.between(lastDonationDate, LocalDate.now()) >= MIN_DAYS_BETWEEN_DONATIONS;
    }

    @Transient
    public long getDaysUntilEligible() {
        if (lastDonationDate == null) {
            return 0L;
        }
        long elapsed = ChronoUnit.DAYS.between(lastDonationDate, LocalDate.now());
        return Math.max(0L, MIN_DAYS_BETWEEN_DONATIONS - elapsed);
    }

    @Transient
    public LocalDate getNextEligibleDate() {
        if (lastDonationDate == null) {
            return LocalDate.now();
        }
        LocalDate next = lastDonationDate.plusDays(MIN_DAYS_BETWEEN_DONATIONS);
        return next.isBefore(LocalDate.now()) ? LocalDate.now() : next;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public BloodGroup getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(BloodGroup bloodGroup) { this.bloodGroup = bloodGroup; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public LocalDate getLastDonationDate() { return lastDonationDate; }
    public void setLastDonationDate(LocalDate lastDonationDate) { this.lastDonationDate = lastDonationDate; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
