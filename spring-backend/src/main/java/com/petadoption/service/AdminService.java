package com.petadoption.service;

import com.petadoption.dto.DashboardStatsDTO;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.User;
import com.petadoption.patterns.facade.DashboardFacade;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class AdminService {
    private static final Logger log = LoggerFactory.getLogger(AdminService.class);

    private final UserRepository userRepository;
    private final DashboardFacade dashboardFacade;

    public AdminService(UserRepository userRepository, DashboardFacade dashboardFacade) {
        this.userRepository = userRepository;
        this.dashboardFacade = dashboardFacade;
    }

    public DashboardStatsDTO getDashboardStats() {
        return dashboardFacade.getStats();
    }

    public List<Map<String, Object>> getAdoptionTrend() {
        return dashboardFacade.getAdoptionTrend();
    }

    public List<Map<String, Object>> getDonationTrend() {
        return dashboardFacade.getDonationTrend();
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getPendingApprovals() {
        List<User> volunteers = userRepository.findByRoleAndApproved("volunteer", false);
        List<User> vets = userRepository.findByRoleAndApproved("vet", false);
        return java.util.stream.Stream.concat(volunteers.stream(), vets.stream()).toList();
    }

    @Transactional
    public User approveUser(Long userId, boolean approved) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setApproved(approved);
        User saved = userRepository.save(user);
        log.info("User {} approval set to {}", userId, approved);
        return saved;
    }

    @Transactional
    public User updateUser(Long userId, Map<String, String> payload) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (payload.containsKey("name")) {
            user.setName(payload.get("name"));
        }
        if (payload.containsKey("phone")) {
            user.setPhone(payload.get("phone"));
        }
        if (payload.containsKey("role")) {
            user.setRole(payload.get("role"));
        }
        if (payload.containsKey("approved")) {
            user.setApproved(Boolean.valueOf(payload.get("approved")));
        }

        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        userRepository.delete(user);
        log.info("User {} deleted", userId);
    }
}
