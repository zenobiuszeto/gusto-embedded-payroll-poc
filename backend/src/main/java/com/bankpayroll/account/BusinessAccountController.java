package com.bankpayroll.account;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class BusinessAccountController {
    private final AccountService accountService;

    public BusinessAccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping("/{customerId}")
    public BusinessAccount get(@PathVariable("customerId") String customerId) {
        return accountService.getOrCreate(customerId);
    }

    @GetMapping("/{customerId}/transactions")
    public List<AccountTransaction> transactions(@PathVariable("customerId") String customerId) {
        return accountService.transactions(customerId);
    }

    @PostMapping("/{customerId}/deposit")
    public AccountTransaction deposit(@PathVariable("customerId") String customerId, @RequestBody AmountRequest req) {
        return accountService.deposit(customerId, req.amount(), req.description());
    }

    @PostMapping("/{customerId}/withdraw")
    public AccountTransaction withdraw(@PathVariable("customerId") String customerId, @RequestBody AmountRequest req) {
        return accountService.withdraw(customerId, req.amount(), req.description());
    }

    @PostMapping("/transfer")
    public TransferResult transfer(@RequestBody TransferRequest req) {
        return accountService.transfer(req.fromCustomerId(), req.toCustomerId(), req.amount(), req.description());
    }
}

record AmountRequest(BigDecimal amount, String description) {}
record TransferRequest(String fromCustomerId, String toCustomerId, BigDecimal amount, String description) {}
