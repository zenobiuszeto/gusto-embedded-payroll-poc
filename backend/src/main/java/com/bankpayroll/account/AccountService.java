package com.bankpayroll.account;

import com.bankpayroll.audit.AuditService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class AccountService {
    private final BusinessAccountRepository accountRepo;
    private final AccountTransactionRepository transactionRepo;
    private final AuditService audit;

    public AccountService(
            BusinessAccountRepository accountRepo,
            AccountTransactionRepository transactionRepo,
            AuditService audit
    ) {
        this.accountRepo = accountRepo;
        this.transactionRepo = transactionRepo;
        this.audit = audit;
    }

    public BusinessAccount getOrCreate(String customerId) {
        return accountRepo.findById(customerId).orElseGet(() -> accountRepo.save(BusinessAccount.demo(customerId)));
    }

    public List<AccountTransaction> transactions(String customerId) {
        return transactionRepo.findByCustomerIdOrderByPostedAtDesc(customerId);
    }

    @Transactional
    public AccountTransaction deposit(String customerId, BigDecimal amount, String description) {
        return credit(customerId, amount, description, "BANKING_UI", null);
    }

    @Transactional
    public AccountTransaction credit(String customerId, BigDecimal amount, String description, String channel, String referenceId) {
        validateAmount(amount);
        BusinessAccount account = getOrCreate(customerId);
        account.availableBalance = account.availableBalance.add(amount);
        account.currentBalance = account.currentBalance.add(amount);
        accountRepo.save(account);
        AccountTransaction tx = createTransaction(customerId, "CREDIT", channel, description, amount, account.availableBalance, referenceId);
        audit.record("ACCOUNT_DEPOSIT", tx.transactionId + " amount=" + amount);
        return tx;
    }

    @Transactional
    public AccountTransaction withdraw(String customerId, BigDecimal amount, String description) {
        return debit(customerId, amount, description, "BANKING_UI", null);
    }

    @Transactional
    public AccountTransaction debit(String customerId, BigDecimal amount, String description, String channel, String referenceId) {
        validateAmount(amount);
        BusinessAccount account = getOrCreate(customerId);
        if (account.availableBalance.compareTo(amount) < 0) {
            throw new IllegalStateException("Insufficient available balance");
        }
        account.availableBalance = account.availableBalance.subtract(amount);
        account.currentBalance = account.currentBalance.subtract(amount);
        accountRepo.save(account);
        AccountTransaction tx = createTransaction(customerId, "DEBIT", channel, description, amount, account.availableBalance, referenceId);
        audit.record("ACCOUNT_DEBIT", tx.transactionId + " amount=" + amount + " channel=" + channel);
        return tx;
    }

    @Transactional
    public TransferResult transfer(String fromCustomerId, String toCustomerId, BigDecimal amount, String description) {
        if (fromCustomerId == null || fromCustomerId.isBlank() || toCustomerId == null || toCustomerId.isBlank()) {
            throw new IllegalArgumentException("Both fromCustomerId and toCustomerId are required");
        }
        if (fromCustomerId.equals(toCustomerId)) {
            throw new IllegalArgumentException("Transfer source and destination must be different");
        }
        String transferId = "XFER-" + UUID.randomUUID();
        String transferDescription = (description == null || description.isBlank()) ? "Business transfer" : description;
        AccountTransaction debitTx = debit(fromCustomerId, amount, transferDescription, "ACCOUNT_TRANSFER", transferId);
        AccountTransaction creditTx = credit(toCustomerId, amount, transferDescription, "ACCOUNT_TRANSFER", transferId);
        audit.record("ACCOUNT_TRANSFER", transferId + " from=" + fromCustomerId + " to=" + toCustomerId + " amount=" + amount);
        return new TransferResult(transferId, debitTx, creditTx);
    }

    private AccountTransaction createTransaction(
            String customerId,
            String type,
            String channel,
            String description,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String referenceId
    ) {
        AccountTransaction tx = new AccountTransaction();
        tx.transactionId = "TXN-" + UUID.randomUUID();
        tx.customerId = customerId;
        tx.postedAt = Instant.now();
        tx.type = type;
        tx.channel = channel;
        tx.description = description;
        tx.amount = amount;
        tx.balanceAfter = balanceAfter;
        tx.referenceId = referenceId;
        return transactionRepo.save(tx);
    }

    private void validateAmount(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Amount must be greater than zero");
        }
    }
}

record TransferResult(String transferId, AccountTransaction debitTransaction, AccountTransaction creditTransaction) {}