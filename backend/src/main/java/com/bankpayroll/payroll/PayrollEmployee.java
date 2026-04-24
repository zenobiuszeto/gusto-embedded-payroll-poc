package com.bankpayroll.payroll;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class PayrollEmployee {
    @Id public String employeeId;
    public String companyId;
    public String gustoEmployeeUuid;
    public String firstName;
    public String lastName;
    public BigDecimal annualSalary;
    public String onboardingStatus;
}
