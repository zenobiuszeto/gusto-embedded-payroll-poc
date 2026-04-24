package com.bankpayroll.payroll;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/payroll")
public class PayrollController {
    private final PayrollService service;

    public PayrollController(PayrollService service) {
        this.service = service;
    }

    @PostMapping("/companies") public PayrollCompany createCompany(@RequestBody CreatePayrollCompanyRequest req) { return service.createCompany(req); }
    @GetMapping("/companies/{id}/status") public PayrollCompany company(@PathVariable("id") String id) { return service.getCompany(id).orElseThrow(); }
    @PostMapping("/employees") public PayrollEmployee addEmployee(@RequestBody CreateEmployeeRequest req) { return service.addEmployee(req); }
    @GetMapping("/employees") public List<PayrollEmployee> employees(@RequestParam("companyId") String companyId) { return service.employees(companyId); }
    @PostMapping("/runs/preview") public PayrollRun preview(@RequestBody PreviewPayrollRequest req) { return service.preview(req); }
    @PostMapping("/runs/submit") public PayrollRun submit(@RequestBody PreviewPayrollRequest req) { return service.submit(req); }
    @GetMapping("/runs") public List<PayrollRun> runs(@RequestParam("companyId") String companyId) { return service.runs(companyId); }
}
