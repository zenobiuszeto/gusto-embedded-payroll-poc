package com.bankpayroll.risk;

import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Service
public class RiskService {
    public void validatePayroll(BigDecimal amount) {
        if (amount.compareTo(new BigDecimal("50000")) > 0) {
            throw new IllegalStateException("Payroll exceeds POC limit of $50,000 and requires dual approval");
        }
    }
}
