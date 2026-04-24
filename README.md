# Gusto Embedded Payroll POC for Business Checking

A runnable proof-of-concept showing how a bank can embed payroll into a Business Checking application using:

- React + TypeScript frontend
- Java 21 + Spring Boot backend
- PostgreSQL via Docker Compose
- Mocked Gusto Embedded Payroll adapter
- Payroll onboarding, employee setup, payroll preview/submit, ledger debit simulation, and webhook processing
- Banking actions (deposit/withdraw) with account transaction history, including payroll funding debits

> This POC uses a mocked Gusto client so it can run locally without Gusto credentials. Replace `MockGustoClient` with a real API adapter when integrating with Gusto's sandbox.

## Architecture

```text
React Frontend
  ├── Business Checking Dashboard
  ├── Payroll Setup
  ├── Employees
  ├── Run Payroll
  └── Payroll Activity

        ↓ REST

Spring Boot Backend
  ├── Business Account API
  ├── Payroll API
  ├── Mock Gusto Adapter
  ├── Risk Checks
  ├── Ledger Debit Simulation
  ├── Webhook Receiver
  └── Audit Trail

        ↓

PostgreSQL
```

## Demo Flow

1. Open dashboard and view business checking balance.
2. Click **Enable Embedded Payroll**.
3. Add employees.
4. Preview payroll.
5. Submit payroll.
6. See checking account debit and payroll activity.
7. Send a mock Gusto webhook to mark payroll as paid.

## Run Locally

### Prerequisites

- Java 21+
- Node.js 20+
- Docker Desktop
- Maven

### Start database

```bash
docker compose up -d postgres
```

### Start backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at:

```text
http://localhost:8080
```

Swagger/OpenAPI:

```text
http://localhost:8080/swagger-ui.html
```

### Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Useful API Calls

### Get account

```bash
curl http://localhost:8080/api/accounts/demo-business-001
```

### Get account transactions

```bash
curl http://localhost:8080/api/accounts/demo-business-001/transactions
```

### Deposit to checking

```bash
curl -X POST http://localhost:8080/api/accounts/demo-business-001/deposit \
  -H 'Content-Type: application/json' \
  -d '{"amount":2500,"description":"Incoming invoice payment"}'
```

### Withdraw from checking

```bash
curl -X POST http://localhost:8080/api/accounts/demo-business-001/withdraw \
  -H 'Content-Type: application/json' \
  -d '{"amount":300,"description":"Vendor transfer"}'
```

### Transfer between business accounts

```bash
curl -X POST http://localhost:8080/api/accounts/transfer \
  -H 'Content-Type: application/json' \
  -d '{"fromCustomerId":"demo-business-001","toCustomerId":"demo-business-002","amount":500,"description":"Treasury sweep"}'
```

### Enable payroll company

```bash
curl -X POST http://localhost:8080/api/payroll/companies \
  -H 'Content-Type: application/json' \
  -d '{"businessCustomerId":"demo-business-001","businessName":"Zeto Consulting LLC","ein":"123456789"}'
```

### Add employee

```bash
curl -X POST http://localhost:8080/api/payroll/employees \
  -H 'Content-Type: application/json' \
  -d '{"companyId":"company-demo-business-001","firstName":"Ava","lastName":"Patel","annualSalary":120000}'
```

### Preview payroll

```bash
curl -X POST http://localhost:8080/api/payroll/runs/preview \
  -H 'Content-Type: application/json' \
  -d '{"companyId":"company-demo-business-001","payPeriodStart":"2026-04-01","payPeriodEnd":"2026-04-15","payDate":"2026-04-30"}'
```

### Mock webhook

```bash
curl -X POST http://localhost:8080/api/gusto/webhooks \
  -H 'Content-Type: application/json' \
  -d '{"eventType":"payroll.paid","resourceUuid":"latest","payload":{"status":"PAID"}}'
```

## POC Notes

This is intentionally designed as a bank-grade starter POC, not production code. Before production, add:

- Real Gusto OAuth/token handling
- Gusto webhook signature validation
- KYB/KYC integration
- OFAC/sanctions checks
- NACHA compliance controls
- Real ledger/core banking posting
- Idempotency keys
- Full audit immutability
- Segregated duties and dual approval for high-value payroll
- Reconciliation and ACH return workflows
