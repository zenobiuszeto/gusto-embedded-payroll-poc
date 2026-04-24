package com.bankpayroll.account;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, String> {
    List<AccountTransaction> findByCustomerIdOrderByPostedAtDesc(String customerId);
}