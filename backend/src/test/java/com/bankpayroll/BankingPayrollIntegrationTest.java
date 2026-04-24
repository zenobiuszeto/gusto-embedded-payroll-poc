package com.bankpayroll;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BankingPayrollIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void depositAndWithdrawShouldUpdateAccountBalances() throws Exception {
        String customerId = "it-customer-001";

        mvc.perform(post("/api/accounts/{customerId}/deposit", customerId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "amount": 1200,
                                  "description": "Initial funding"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("CREDIT"));

        mvc.perform(post("/api/accounts/{customerId}/withdraw", customerId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "amount": 450,
                                  "description": "Vendor payment"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("DEBIT"));

        mvc.perform(get("/api/accounts/{customerId}", customerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableBalance").value(750.0))
                .andExpect(jsonPath("$.currentBalance").value(750.0));
    }

    @Test
    void submitPayrollShouldDebitCheckingAndCreateRun() throws Exception {
        String customerId = "it-customer-002";
        String companyId = "company-" + customerId;

        mvc.perform(post("/api/payroll/companies")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "businessCustomerId": "it-customer-002",
                                  "businessName": "Integration Test LLC",
                                  "ein": "123456789"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyId").value(companyId));

        mvc.perform(post("/api/accounts/{customerId}/deposit", customerId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "amount": 2000,
                                  "description": "Payroll reserve"
                                }
                                """))
                .andExpect(status().isOk());

        mvc.perform(post("/api/payroll/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "companyId": "company-it-customer-002",
                                  "firstName": "Ava",
                                  "lastName": "Patel",
                                  "annualSalary": 24000
                                }
                                """))
                .andExpect(status().isOk());

        mvc.perform(post("/api/payroll/runs/submit")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "companyId": "company-it-customer-002",
                                  "payPeriodStart": "2026-04-01",
                                  "payPeriodEnd": "2026-04-15",
                                  "payDate": "2026-04-30"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.ledgerEntryId").exists());

        mvc.perform(get("/api/accounts/{customerId}/transactions", customerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.channel=='PAYROLL_LEDGER')]").isNotEmpty());
    }
}
