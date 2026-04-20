package com.petadoption.patterns.strategy;

// DESIGN PRINCIPLE: Open/Closed Principle (OCP)
// New payment types can be added by implementing this interface without changing existing code.
public interface PaymentStrategy {
    PaymentResult processPayment(Double amount, String donorName);
}
