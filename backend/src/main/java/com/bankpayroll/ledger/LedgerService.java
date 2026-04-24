package com.bankpayroll.ledger;

import com.bankpayroll.account.AccountService;
import com.bankpayroll.account.AccountTransaction;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class LedgerService {
    private final AccountService accountService;

    public LedgerService(AccountService accountService) {
        this.accountService = accountService;
    }

    @Transactional
    public String debitPayrollFunding(String customerId, BigDecimal amount) {
        AccountTransaction tx = accountService.debit(
                customerId,
                amount,
                "Payroll funding debit",
                "PAYROLL_LEDGER",
                null
        );
        return tx.transactionId;
    }
}
