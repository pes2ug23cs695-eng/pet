package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.dto.DonationDTO;
import com.petadoption.model.Donation;
import com.petadoption.service.DonationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> donate(@Valid @RequestBody DonationDTO dto) {
        Donation donation = donationService.processDonation(dto);
        return ResponseEntity.ok(ApiResponse.ok("Donation processed", toMap(donation)));
    }

    @GetMapping("/my/{userId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> myDonations(@PathVariable Long userId) {
        List<Map<String, Object>> data = donationService.getByUser(userId).stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/admin/donations")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> allDonations() {
        List<Map<String, Object>> data = donationService.getAll().stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    private Map<String, Object> toMap(Donation donation) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", donation.getId());
        map.put("donorId", donation.getDonor() != null ? donation.getDonor().getId() : null);
        map.put("donorName", donation.getDonorName());
        map.put("donorEmail", donation.getDonorEmail());
        map.put("amount", donation.getAmount());
        map.put("paymentMethod", donation.getPaymentMethod());
        map.put("transactionId", donation.getTransactionId());
        map.put("receiptNumber", donation.getReceiptNumber());
        map.put("paymentStatus", donation.getPaymentStatus() != null ? donation.getPaymentStatus().name() : null);
        map.put("donationDate", donation.getDonationDate());
        return map;
    }
}
