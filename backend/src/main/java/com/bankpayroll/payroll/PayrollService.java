package com.bankpayroll.payroll;

import com.bankpayroll.audit.AuditService;
import com.bankpayroll.gusto.MockGustoClient;
import com.bankpayroll.ledger.LedgerService;
import com.bankpayroll.risk.RiskService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
public class PayrollService {
    private final PayrollCompanyRepository companyRepo;
    private final PayrollEmployeeRepository employeeRepo;
    private final PayrollRunRepository runRepo;
    private final MockGustoClient gusto;
    private final LedgerService ledger;
    private final RiskService risk;
    private final AuditService audit;

    public PayrollService(
            PayrollCompanyRepository companyRepo,
            PayrollEmployeeRepository employeeRepo,
            PayrollRunRepository runRepo,
            MockGustoClient gusto,
            LedgerService ledger,
            RiskService risk,
            AuditService audit) {
        this.companyRepo = companyRepo;
        this.employeeRepo = employeeRepo;
        this.runRepo = runRepo;
        this.gusto = gusto;
        this.ledger = ledger;
        this.risk = risk;
        this.audit = audit;
    }

    @Transactional
    public PayrollCompany createCompany(CreatePayrollCompanyRequest req) {
        String companyId = "company-" + req.businessCustomerId();
        Optional<PayrollCompany> existing = companyRepo.findById(companyId);
        if (existing.isPresent()) {
            return existing.get();
        }
        var response = gusto.createCompany(req.businessName());
        PayrollCompany c = new PayrollCompany();
        c.companyId = companyId;
        c.businessCustomerId = req.businessCustomerId();
        c.businessName = req.businessName();
        c.ein = req.ein();
        c.gustoCompanyUuid = response.get("gustoCompanyUuid");
        c.onboardingStatus = "COMPLETE_FOR_POC";
        c.approvalStatus = "APPROVED_FOR_POC";
        c.bankVerificationStatus = "VERIFIED_FOR_POC";
        audit.record("PAYROLL_COMPANY_CREATED", c.businessName);
        return companyRepo.save(c);
    }

    public Optional<PayrollCompany> getCompany(String companyId) { return companyRepo.findById(companyId); }

    @Transactional
    public PayrollEmployee addEmployee(CreateEmployeeRequest req) {
        var response = gusto.createEmployee(req.firstName(), req.lastName());
        PayrollEmployee e = new PayrollEmployee();
        e.employeeId = "EMP-" + UUID.randomUUID();
        e.companyId = req.companyId();
        e.gustoEmployeeUuid = response.get("gustoEmployeeUuid");
        e.firstName = req.firstName();
        e.lastName = req.lastName();
        e.annualSalary = req.annualSalary();
        e.onboardingStatus = response.get("status");
        audit.record("PAYROLL_EMPLOYEE_CREATED", e.firstName + " " + e.lastName);
        return employeeRepo.save(e);
    }

    public List<PayrollEmployee> employees(String companyId) { return employeeRepo.findByCompanyId(companyId); }

    public PayrollRun preview(PreviewPayrollRequest req) {
        List<PayrollEmployee> employees = employeeRepo.findByCompanyId(req.companyId());
        BigDecimal gross = employees.stream()
                .map(e -> e.annualSalary.divide(new BigDecimal("24"), 2, RoundingMode.HALF_UP))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        PayrollRun run = new PayrollRun();
        run.payrollRunId = "PREVIEW";
        run.companyId = req.companyId();
        run.payPeriodStart = req.payPeriodStart();
        run.payPeriodEnd = req.payPeriodEnd();
        run.payDate = req.payDate();
        run.grossAmount = gross;
        run.taxAmount = gross.multiply(new BigDecimal("0.23")).setScale(2, RoundingMode.HALF_UP);
        run.netAmount = gross.subtract(run.taxAmount);
        run.status = "PREVIEW";
        return run;
    }

    @Transactional
    public PayrollRun submit(PreviewPayrollRequest req) {
        PayrollRun run = preview(req);
        risk.validatePayroll(run.grossAmount);
        PayrollCompany company = companyRepo.findById(req.companyId()).orElseThrow();
        String ledgerEntryId = ledger.debitPayrollFunding(company.businessCustomerId, run.grossAmount);
        var gustoResponse = gusto.submitPayroll();
        run.payrollRunId = "PAY-" + UUID.randomUUID();
        run.gustoPayrollUuid = gustoResponse.get("gustoPayrollUuid");
        run.status = gustoResponse.get("status");
        run.ledgerEntryId = ledgerEntryId;
        audit.record("PAYROLL_SUBMITTED", run.payrollRunId + " gross=" + run.grossAmount);
        return runRepo.save(run);
    }

    public List<PayrollRun> runs(String companyId) { return runRepo.findByCompanyIdOrderByPayDateDesc(companyId); }

    @Transactional
    public void markLatestPaid() {
        List<PayrollRun> runs = runRepo.findAll();
        if (!runs.isEmpty()) {
            PayrollRun latest = runs.get(runs.size() - 1);
            latest.status = "PAID";
            runRepo.save(latest);
            audit.record("GUSTO_WEBHOOK_PAYROLL_PAID", latest.payrollRunId);
        }
    }
}

record CreatePayrollCompanyRequest(String businessCustomerId, String businessName, String ein) {}
record CreateEmployeeRequest(String companyId, String firstName, String lastName, BigDecimal annualSalary) {}
record PreviewPayrollRequest(String companyId, LocalDate payPeriodStart, LocalDate payPeriodEnd, LocalDate payDate) {}
