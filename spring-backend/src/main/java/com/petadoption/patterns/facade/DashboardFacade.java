package com.petadoption.patterns.facade;

import com.petadoption.dto.DashboardStatsDTO;
import com.petadoption.model.AdoptionApplication;
import com.petadoption.model.ApplicationStatus;
import com.petadoption.model.Donation;
import com.petadoption.model.PetStatus;
import com.petadoption.repository.AdoptionApplicationRepository;
import com.petadoption.repository.DonationRepository;
import com.petadoption.repository.PetRepository;
import com.petadoption.repository.UserRepository;
import com.petadoption.repository.VolunteerScheduleRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class DashboardFacade {
    private final PetRepository petRepository;
    private final AdoptionApplicationRepository adoptionApplicationRepository;
    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final VolunteerScheduleRepository volunteerScheduleRepository;

    public DashboardFacade(PetRepository petRepository,
                           AdoptionApplicationRepository adoptionApplicationRepository,
                           DonationRepository donationRepository,
                           UserRepository userRepository,
                           VolunteerScheduleRepository volunteerScheduleRepository) {
        this.petRepository = petRepository;
        this.adoptionApplicationRepository = adoptionApplicationRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.volunteerScheduleRepository = volunteerScheduleRepository;
    }

    public DashboardStatsDTO getStats() {
        long totalPets = petRepository.count();
        long availablePets = petRepository.countByStatus(PetStatus.AVAILABLE);
        long adoptedPets = petRepository.countByStatus(PetStatus.ADOPTED);
        long pendingApps = adoptionApplicationRepository.countByStatus(ApplicationStatus.SUBMITTED);
        long totalUsers = userRepository.count();
        Double totalDonation = donationRepository.getTotalDonationAmount();
        long activeShifts = volunteerScheduleRepository.countByStatus("SCHEDULED");

        return new DashboardStatsDTO(
                totalPets,
                availablePets,
                adoptedPets,
                pendingApps,
                totalUsers,
                totalDonation != null ? totalDonation : 0.0,
                activeShifts
        );
    }

    public List<Map<String, Object>> getAdoptionTrend() {
        LocalDate fromDate = LocalDate.now().minusMonths(6);
        List<AdoptionApplication> applications = adoptionApplicationRepository.findRecentApplications(fromDate);

        return applications.stream()
                .collect(Collectors.groupingBy(a -> a.getSubmittedDate().getMonthValue(), Collectors.counting()))
                .entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("month", e.getKey());
                    item.put("count", e.getValue());
                    return item;
                })
                .toList();
    }

    public List<Map<String, Object>> getDonationTrend() {
        return donationRepository.findAll().stream()
                .filter(d -> d.getDonationDate() != null)
                .collect(Collectors.groupingBy(d -> d.getDonationDate().getMonthValue(),
                        Collectors.summingDouble(Donation::getAmount)))
                .entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("month", e.getKey());
                    item.put("total", e.getValue());
                    return item;
                })
                .toList();
    }
}
