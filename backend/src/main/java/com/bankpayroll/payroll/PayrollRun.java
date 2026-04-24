package com.bankpayroll.payroll;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
public class PayrollRun {
    @Id public String payrollRunId;
    public String companyId;
    public String gustoPayrollUuid;
    public LocalDate payPeriodStart;
    public LocalDate payPeriodEnd;
    public LocalDate payDate;
    public BigDecimal grossAmount;
    public BigDecimal taxAmount;
    public BigDecimal netAmount;
    public String status;
    public String ledgerEntryId;
}
