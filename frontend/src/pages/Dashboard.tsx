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
    <h1>Business Checking &amp; Embedded Payroll</h1>

    {/* Amex-style account card strip */}
    <div style={{ background: 'linear-gradient(135deg, #00175A 0%, #006FCF 100%)', borderRadius: 16, padding: '28px 32px', marginBottom: 24, color: 'white', position: 'relative', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,23,90,0.28)' }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 260, height: 260, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', transform: 'translate(80px,-80px)' }} />
      <div style={{ position: 'absolute', bottom: 0, right: 60, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', transform: 'translateY(60px)' }} />
      <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>American Express · Business Checking</p>
      <h2 style={{ margin: '0 0 4px', fontSize: 32, fontWeight: 800, letterSpacing: '0.01em' }}>{account.data?.businessName ?? 'Loading...'}</h2>
      <p style={{ margin: '0 0 20px', fontSize: 13, opacity: 0.65 }}>{account.data?.accountId ?? '—'} · {account.data?.status}</p>
      <div style={{ display: 'flex', gap: 32 }}>
        <div><p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Available</p><p style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>${Number(account.data?.availableBalance ?? 0).toLocaleString()}</p></div>
        <div><p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Current</p><p style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>${Number(account.data?.currentBalance ?? 0).toLocaleString()}</p></div>
      </div>
    </div>

    <section className="grid">
      <div className="card"><span>Payroll Status</span><h2 style={{ fontSize: 18 }}>{company.data ? company.data.onboardingStatus : 'Not Enabled'}</h2><p style={{ fontSize: 13, marginBottom: 14 }}>{company.data?.approvalStatus ?? 'Enable payroll to get started.'}</p><button onClick={() => enable.mutate()} disabled={enable.isPending || !!company.data}>{company.data ? 'Enabled' : enable.isPending ? 'Enabling...' : 'Enable Embedded Payroll'}</button></div>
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
