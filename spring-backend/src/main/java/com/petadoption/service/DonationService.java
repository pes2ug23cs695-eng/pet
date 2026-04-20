package com.petadoption.service;

import com.petadoption.dto.DonationDTO;
import com.petadoption.exception.BadRequestException;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.Donation;
import com.petadoption.model.PaymentStatus;
import com.petadoption.model.User;
import com.petadoption.patterns.observer.AppEvent;
import com.petadoption.patterns.observer.EventPublisherService;
import com.petadoption.patterns.strategy.CardPayment;
import com.petadoption.patterns.strategy.NetBankingPayment;
import com.petadoption.patterns.strategy.PaymentContext;
import com.petadoption.patterns.strategy.PaymentResult;
import com.petadoption.patterns.strategy.PaymentStrategy;
import com.petadoption.patterns.strategy.UpiPayment;
import com.petadoption.repository.DonationRepository;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;

@Service
public class DonationService {
    private static final Logger log = LoggerFactory.getLogger(DonationService.class);

    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final EventPublisherService eventPublisherService;

    public DonationService(DonationRepository donationRepository,
                           UserRepository userRepository,
                           EventPublisherService eventPublisherService) {
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.eventPublisherService = eventPublisherService;
    }

    @Transactional
    public Donation processDonation(DonationDTO dto) {
        PaymentStrategy strategy = resolveStrategy(dto.getPaymentMethod());
        PaymentContext context = new PaymentContext(strategy);
        PaymentResult paymentResult = context.execute(dto.getAmount(), dto.getDonorName());

        Donation donation = new Donation();
        donation.setAmount(dto.getAmount());
        donation.setPaymentMethod(dto.getPaymentMethod());
        donation.setDonorName(dto.getDonorName());
        donation.setDonorEmail(dto.getDonorEmail());
        donation.setTransactionId(paymentResult.getTransactionId());
        donation.setReceiptNumber(paymentResult.getReceiptNumber());
        donation.setDonationDate(LocalDate.now());
        donation.setPaymentStatus(paymentResult.isSuccess() ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);

        if (dto.getDonorId() != null) {
            User donor = userRepository.findById(dto.getDonorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Donor not found"));
            donation.setDonor(donor);
            if (donation.getDonorEmail() == null) {
                donation.setDonorEmail(donor.getEmail());
            }
            if (donation.getDonorName() == null) {
                donation.setDonorName(donor.getName());
            }
        }

        Donation saved = donationRepository.save(donation);

        if (saved.getPaymentStatus() == PaymentStatus.SUCCESS) {
            eventPublisherService.publish(new AppEvent(
                    "DONATION_SUCCESS",
                    saved.getDonor() != null ? saved.getDonor().getId() : null,
                    saved.getDonorEmail(),
                    "Donation received. Receipt: " + saved.getReceiptNumber(),
                    new HashMap<>()
            ));
        }

        log.info("Donation {} processed with status {}", saved.getId(), saved.getPaymentStatus());
        return saved;
    }

    public List<Donation> getByUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return donationRepository.findByDonorEmail(user.getEmail());
    }

    public List<Donation> getAll() {
        return donationRepository.findAll();
    }

    private PaymentStrategy resolveStrategy(String method) {
        if (method == null) {
            throw new BadRequestException("Payment method is required");
        }

        String normalized = method.toLowerCase();
        return switch (normalized) {
            case "upi" -> new UpiPayment();
            case "card", "credit_card", "debit_card" -> new CardPayment();
            case "netbanking", "net_banking" -> new NetBankingPayment();
            default -> throw new BadRequestException("Unsupported payment method");
        };
    }
}
