package com.petadoption.patterns.strategy;

public class PaymentContext {
    private final PaymentStrategy strategy;

    public PaymentContext(PaymentStrategy strategy) {
        this.strategy = strategy;
    }

    public PaymentResult execute(Double amount, String donorName) {
        return strategy.processPayment(amount, donorName);
    }
}
