const BASE = "http://localhost:8080/api";

const CUSTOMER_ID = window.localStorage.getItem("customerId") ?? "demo-business-001";
const COMPANY_ID = `company-${CUSTOMER_ID}`;

export type TransferResult = {
  transferId: string;
  debitTransaction: AccountTransaction;
  creditTransaction: AccountTransaction;
};

export type Account = {
  customerId: string;
  businessName: string;
  accountId: string;
  availableBalance: number;
  currentBalance: number;
  status: string;
};

export type AccountTransaction = {
  transactionId: string;
  customerId: string;
  postedAt: string;
  type: "DEBIT" | "CREDIT";
  channel: string;
  description: string;
  amount: number;
  balanceAfter: number;
  referenceId?: string;
};

export type PayrollCompany = {
  companyId: string;
  businessCustomerId: string;
  businessName: string;
  ein: string;
  gustoCompanyUuid: string;
  onboardingStatus: string;
  approvalStatus: string;
  bankVerificationStatus: string;
};

export type PayrollEmployee = {
  employeeId: string;
  companyId: string;
  gustoEmployeeUuid: string;
  firstName: string;
  lastName: string;
  annualSalary: number;
  onboardingStatus: string;
};

export type PayrollRun = {
  payrollRunId: string;
  companyId: string;
  gustoPayrollUuid?: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  payDate: string;
  grossAmount: number;
  taxAmount: number;
  netAmount: number;
  status: string;
  ledgerEntryId?: string;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  account: () => request<Account>(`/accounts/${CUSTOMER_ID}`),
  accountById: (customerId: string) => request<Account>(`/accounts/${customerId}`),
  transactions: () => request<AccountTransaction[]>(`/accounts/${CUSTOMER_ID}/transactions`),
  deposit: (amount: number, description: string) => request<AccountTransaction>(`/accounts/${CUSTOMER_ID}/deposit`, { method: "POST", body: JSON.stringify({ amount, description }) }),
  withdraw: (amount: number, description: string) => request<AccountTransaction>(`/accounts/${CUSTOMER_ID}/withdraw`, { method: "POST", body: JSON.stringify({ amount, description }) }),
  transfer: (toCustomerId: string, amount: number, description: string) => request<TransferResult>("/accounts/transfer", { method: "POST", body: JSON.stringify({ fromCustomerId: CUSTOMER_ID, toCustomerId, amount, description }) }),
  createCompany: () => request<PayrollCompany>("/payroll/companies", { method: "POST", body: JSON.stringify({ businessCustomerId: CUSTOMER_ID, businessName: "Zeto Consulting LLC", ein: "123456789" }) }),
  company: () => request<PayrollCompany>(`/payroll/companies/${COMPANY_ID}/status`),
  employees: () => request<PayrollEmployee[]>(`/payroll/employees?companyId=${COMPANY_ID}`),
  addEmployee: (employee: { firstName: string; lastName: string; annualSalary: number; }) => request<PayrollEmployee>("/payroll/employees", { method: "POST", body: JSON.stringify({ companyId: COMPANY_ID, ...employee }) }),
  preview: (payload: { payPeriodStart: string; payPeriodEnd: string; payDate: string; }) => request<PayrollRun>("/payroll/runs/preview", { method: "POST", body: JSON.stringify({ companyId: COMPANY_ID, ...payload }) }),
  submit: (payload: { payPeriodStart: string; payPeriodEnd: string; payDate: string; }) => request<PayrollRun>("/payroll/runs/submit", { method: "POST", body: JSON.stringify({ companyId: COMPANY_ID, ...payload }) }),
  runs: () => request<PayrollRun[]>(`/payroll/runs?companyId=${COMPANY_ID}`),
  webhookPaid: () => request<any>("/gusto/webhooks", { method: "POST", body: JSON.stringify({ eventType: "payroll.paid", resourceUuid: "latest", payload: { status: "PAID" } }) })
};
