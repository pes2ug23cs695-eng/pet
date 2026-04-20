package com.petadoption.dto;

public class DashboardStatsDTO {
    private long totalPets;
    private long availablePets;
    private long adoptedPets;
    private long pendingApplications;
    private long totalUsers;
    private double totalDonationAmount;
    private long activeShifts;

    public DashboardStatsDTO() {
    }

    public DashboardStatsDTO(long totalPets, long availablePets, long adoptedPets, long pendingApplications,
                             long totalUsers, double totalDonationAmount, long activeShifts) {
        this.totalPets = totalPets;
        this.availablePets = availablePets;
        this.adoptedPets = adoptedPets;
        this.pendingApplications = pendingApplications;
        this.totalUsers = totalUsers;
        this.totalDonationAmount = totalDonationAmount;
        this.activeShifts = activeShifts;
    }

    public long getTotalPets() {
        return totalPets;
    }

    public void setTotalPets(long totalPets) {
        this.totalPets = totalPets;
    }

    public long getAvailablePets() {
        return availablePets;
    }

    public void setAvailablePets(long availablePets) {
        this.availablePets = availablePets;
    }

    public long getAdoptedPets() {
        return adoptedPets;
    }

    public void setAdoptedPets(long adoptedPets) {
        this.adoptedPets = adoptedPets;
    }

    public long getPendingApplications() {
        return pendingApplications;
    }

    public void setPendingApplications(long pendingApplications) {
        this.pendingApplications = pendingApplications;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public double getTotalDonationAmount() {
        return totalDonationAmount;
    }

    public void setTotalDonationAmount(double totalDonationAmount) {
        this.totalDonationAmount = totalDonationAmount;
    }

    public long getActiveShifts() {
        return activeShifts;
    }

    public void setActiveShifts(long activeShifts) {
        this.activeShifts = activeShifts;
    }
}
