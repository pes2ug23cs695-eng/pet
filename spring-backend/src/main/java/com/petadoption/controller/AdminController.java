package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.dto.DashboardStatsDTO;
import com.petadoption.model.User;
import com.petadoption.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> dashboardStats() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getDashboardStats()));
    }

    @GetMapping("/dashboard/adoption-trend")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> adoptionTrend() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAdoptionTrend()));
    }

    @GetMapping("/dashboard/donation-trend")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> donationTrend() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getDonationTrend()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> users() {
        List<Map<String, Object>> data = adminService.getAllUsers().stream().map(this::toSafeUser).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/users/pending")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> pendingUsers() {
        List<Map<String, Object>> data = adminService.getPendingApprovals().stream().map(this::toSafeUser).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PatchMapping("/users/{id}/approve")
    public ResponseEntity<ApiResponse<Map<String, Object>>> approve(@PathVariable Long id,
                                                                     @RequestParam boolean approved) {
        User user = adminService.approveUser(id, approved);
        return ResponseEntity.ok(ApiResponse.ok("User approval updated", toSafeUser(user)));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> update(@PathVariable Long id,
                                                                    @RequestBody Map<String, String> payload) {
        User user = adminService.updateUser(id, payload);
        return ResponseEntity.ok(ApiResponse.ok("User updated", toSafeUser(user)));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.ok("User deleted", null));
    }

    private Map<String, Object> toSafeUser(User user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", user.getId());
        map.put("name", user.getName());
        map.put("email", user.getEmail());
        map.put("phone", user.getPhone());
        map.put("role", user.getRole());
        map.put("approved", user.getApproved());
        map.put("createdAt", user.getCreatedAt());
        return map;
    }
}
