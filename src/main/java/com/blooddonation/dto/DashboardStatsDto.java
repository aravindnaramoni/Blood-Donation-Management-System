package com.blooddonation.dto;

public class DashboardStatsDto {
    private long totalDonors;
    private long availableDonors;
    private long totalRecipients;
    private long totalRequests;
    private long pendingRequests;
    private long approvedRequests;
    private long completedDonations;
    private long totalUnitsInStock;

    public long getTotalDonors() { return totalDonors; }
    public void setTotalDonors(long totalDonors) { this.totalDonors = totalDonors; }

    public long getAvailableDonors() { return availableDonors; }
    public void setAvailableDonors(long availableDonors) { this.availableDonors = availableDonors; }

    public long getTotalRecipients() { return totalRecipients; }
    public void setTotalRecipients(long totalRecipients) { this.totalRecipients = totalRecipients; }

    public long getTotalRequests() { return totalRequests; }
    public void setTotalRequests(long totalRequests) { this.totalRequests = totalRequests; }

    public long getPendingRequests() { return pendingRequests; }
    public void setPendingRequests(long pendingRequests) { this.pendingRequests = pendingRequests; }

    public long getApprovedRequests() { return approvedRequests; }
    public void setApprovedRequests(long approvedRequests) { this.approvedRequests = approvedRequests; }

    public long getCompletedDonations() { return completedDonations; }
    public void setCompletedDonations(long completedDonations) { this.completedDonations = completedDonations; }

    public long getTotalUnitsInStock() { return totalUnitsInStock; }
    public void setTotalUnitsInStock(long totalUnitsInStock) { this.totalUnitsInStock = totalUnitsInStock; }
}
