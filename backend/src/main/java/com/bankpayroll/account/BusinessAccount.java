package com.bankpayroll.account;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class BusinessAccount {
    @Id public String customerId;
    public String businessName;
    public String accountId;
    public BigDecimal availableBalance;
    public BigDecimal currentBalance;
    public String status;

    public static BusinessAccount demo() {
        return demo("demo-business-001");
    }

    public static BusinessAccount demo(String customerId) {
        BusinessAccount a = new BusinessAccount();
        a.customerId = customerId;
        if ("demo-business-001".equals(customerId)) {
            a.businessName = "Zeto Consulting LLC";
            a.accountId = "DDA-900100200";
            a.availableBalance = new BigDecimal("125000.00");
            a.currentBalance = new BigDecimal("125000.00");
        } else {
            a.businessName = "Business " + customerId;
            a.accountId = "DDA-" + Math.abs(customerId.hashCode());
            a.availableBalance = BigDecimal.ZERO;
            a.currentBalance = BigDecimal.ZERO;
        }
        a.status = "ACTIVE";
        return a;
    }
}
