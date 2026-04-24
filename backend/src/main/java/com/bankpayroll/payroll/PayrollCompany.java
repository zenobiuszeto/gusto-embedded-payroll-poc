package com.bankpayroll.payroll;

import jakarta.persistence.*;

@Entity
public class PayrollCompany {
    @Id public String companyId;
    public String businessCustomerId;
    public String businessName;
    public String ein;
    public String gustoCompanyUuid;
    public String onboardingStatus;
    public String approvalStatus;
    public String bankVerificationStatus;
}
