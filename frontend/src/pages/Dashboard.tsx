import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/payrollApi';

export default function Dashboard() {
  const qc = useQueryClient();
  const [bankAction, setBankAction] = useState({ amount: 1500, description: 'Customer invoice settlement' });
  const account = useQuery({ queryKey: ['account'], queryFn: api.account });
  const company = useQuery({ queryKey: ['company'], queryFn: api.company, retry: false });
  const transactions = useQuery({ queryKey: ['transactions'], queryFn: api.transactions });
  const enable = useMutation({ mutationFn: api.createCompany, onSuccess: () => qc.invalidateQueries() });
  const deposit = useMutation({ mutationFn: () => api.deposit(bankAction.amount, bankAction.description), onSuccess: () => qc.invalidateQueries() });
  const withdraw = useMutation({ mutationFn: () => api.withdraw(bankAction.amount, bankAction.description), onSuccess: () => qc.invalidateQueries() });

  return <div>
    <h1>Business Banking + Embedded Payroll</h1>
    <section className="grid">
      <div className="card"><span>Business</span><h2>{account.data?.businessName ?? 'Loading...'}</h2><p>Status: {account.data?.status}</p></div>
      <div className="card"><span>Available Balance</span><h2>${Number(account.data?.availableBalance ?? 0).toLocaleString()}</h2><p>Account: {account.data?.accountId}</p></div>
      <div className="card"><span>Current Balance</span><h2>${Number(account.data?.currentBalance ?? 0).toLocaleString()}</h2><p>Cash position after payroll debits and banking actions.</p></div>
      <div className="card"><span>Embedded Payroll</span><h2>{company.data ? company.data.onboardingStatus : 'Not Enabled'}</h2><p>{company.data?.approvalStatus ?? 'Enable payroll to start onboarding.'}</p><button onClick={() => enable.mutate()} disabled={enable.isPending || !!company.data}>{company.data ? 'Enabled' : enable.isPending ? 'Enabling...' : 'Enable Embedded Payroll'}</button></div>
    </section>

    <div className="card form">
      <input type="number" value={bankAction.amount} min={1} onChange={e => setBankAction({ ...bankAction, amount: Number(e.target.value) })} />
      <input value={bankAction.description} onChange={e => setBankAction({ ...bankAction, description: e.target.value })} />
      <button onClick={() => deposit.mutate()} disabled={deposit.isPending || withdraw.isPending}>Deposit</button>
      <button className="button-secondary" onClick={() => withdraw.mutate()} disabled={deposit.isPending || withdraw.isPending}>Withdraw</button>
    </div>

    <div className="hero"><h2>Embedded Payroll in Context</h2><p>Payroll is funded directly from business checking, creating shared visibility for treasury and payroll operations in one workflow.</p></div>

    <table>
      <thead><tr><th>Posted</th><th>Type</th><th>Description</th><th>Channel</th><th>Amount</th><th>Balance After</th></tr></thead>
      <tbody>
        {transactions.data?.slice(0, 8).map(t => (
          <tr key={t.transactionId}>
            <td>{new Date(t.postedAt).toLocaleString()}</td>
            <td>{t.type}</td>
            <td>{t.description}</td>
            <td>{t.channel}</td>
            <td>{t.type === 'DEBIT' ? '-' : '+'}${Number(t.amount).toLocaleString()}</td>
            <td>${Number(t.balanceAfter).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
}
