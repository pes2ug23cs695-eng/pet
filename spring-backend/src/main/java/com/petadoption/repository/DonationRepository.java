package com.petadoption.repository;

import com.petadoption.model.Donation;
import com.petadoption.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByDonorEmail(String email);

    @Query("SELECT SUM(d.amount) FROM Donation d WHERE d.paymentStatus = 'SUCCESS'")
    Double getTotalDonationAmount();

    Long countByPaymentStatus(PaymentStatus status);
}
