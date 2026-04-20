package com.petadoption.patterns.strategy;

public class UpiPayment implements PaymentStrategy {
    @Override
    public PaymentResult processPayment(Double amount, String donorName) {
        String txnId = "UPI" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        String receipt = "RCP-UPI-" + System.currentTimeMillis();
        return new PaymentResult(true, txnId, "UPI payment of Rs " + amount + " successful", receipt);
    }
}
