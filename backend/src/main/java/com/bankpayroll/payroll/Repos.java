package com.bankpayroll.payroll;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

interface PayrollCompanyRepository extends JpaRepository<PayrollCompany, String> {}
interface PayrollEmployeeRepository extends JpaRepository<PayrollEmployee, String> { List<PayrollEmployee> findByCompanyId(String companyId); }
interface PayrollRunRepository extends JpaRepository<PayrollRun, String> { List<PayrollRun> findByCompanyIdOrderByPayDateDesc(String companyId); }
