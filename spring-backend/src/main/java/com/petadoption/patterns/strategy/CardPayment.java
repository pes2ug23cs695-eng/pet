package com.petadoption.patterns.strategy;

public class CardPayment implements PaymentStrategy {
    @Override
    public PaymentResult processPayment(Double amount, String donorName) {
        String txnId = "CARD" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        String receipt = "RCP-CARD-" + System.currentTimeMillis();
        return new PaymentResult(true, txnId, "Card payment of Rs " + amount + " successful", receipt);
    }
}
