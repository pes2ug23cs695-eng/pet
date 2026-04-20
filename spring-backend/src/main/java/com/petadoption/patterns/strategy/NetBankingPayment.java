package com.petadoption.patterns.strategy;

public class NetBankingPayment implements PaymentStrategy {
    @Override
    public PaymentResult processPayment(Double amount, String donorName) {
        String txnId = "NB" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        String receipt = "RCP-NB-" + System.currentTimeMillis();
        return new PaymentResult(true, txnId, "Net banking payment of Rs " + amount + " successful", receipt);
    }
}
