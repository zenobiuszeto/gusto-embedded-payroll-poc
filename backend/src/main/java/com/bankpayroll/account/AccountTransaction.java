package com.bankpayroll.account;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
public class AccountTransaction {
    @Id
    public String transactionId;

    public String customerId;
    public Instant postedAt;
    public String type;
    public String channel;

    @Column(length = 1000)
    public String description;

    public BigDecimal amount;
    public BigDecimal balanceAfter;
    public String referenceId;
}