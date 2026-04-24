package com.bankpayroll.gusto;

import org.springframework.stereotype.Component;
import java.util.Map;
import java.util.UUID;

@Component
public class MockGustoClient {
    public Map<String, String> createCompany(String businessName) {
        return Map.of("gustoCompanyUuid", "gusto-co-" + UUID.randomUUID(), "status", "ONBOARDING_IN_PROGRESS");
    }
    public Map<String, String> createEmployee(String firstName, String lastName) {
        return Map.of("gustoEmployeeUuid", "gusto-emp-" + UUID.randomUUID(), "status", "COMPLETE");
    }
    public Map<String, String> submitPayroll() {
        return Map.of("gustoPayrollUuid", "gusto-payroll-" + UUID.randomUUID(), "status", "SUBMITTED");
    }
}
