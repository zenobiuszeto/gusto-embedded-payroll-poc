import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/payrollApi';

export default function AccountSummary() {
  const qc = useQueryClient();
  const [bankAction, setBankAction] = useState({ amount: 1500, description: 'Customer invoice settlement' });
  const account = useQuery({ queryKey: ['account'], queryFn: api.account });
  const transactions = useQuery({ queryKey: ['transactions'], queryFn: api.transactions });
  const deposit = useMutation({ mutationFn: () => api.deposit(bankAction.amount, bankAction.description), onSuccess: () => qc.invalidateQueries() });
  const withdraw = useMutation({ mutationFn: () => api.withdraw(bankAction.amount, bankAction.description), onSuccess: () => qc.invalidateQueries() });

  return (
    <div>
      <h1>Account Summary</h1>

      {/* Amex-style account card */}
      <div style={{ background: 'linear-gradient(135deg, #00175A 0%, #006FCF 100%)', borderRadius: 16, padding: '28px 32px', marginBottom: 24, color: 'white', position: 'relative', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,23,90,0.28)' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: 260, height: 260, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', transform: 'translate(80px,-80px)' }} />
        <div style={{ position: 'absolute', bottom: 0, right: 60, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', transform: 'translateY(60px)' }} />
        <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>American Express · Business Checking</p>
        <h2 style={{ margin: '0 0 4px', fontSize: 32, fontWeight: 800, letterSpacing: '0.01em' }}>{account.data?.businessName ?? 'Loading...'}</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13, opacity: 0.65 }}>{account.data?.accountId ?? '—'} · {account.data?.status}</p>
        <div style={{ display: 'flex', gap: 32 }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Available</p>
            <p style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>${Number(account.data?.availableBalance ?? 0).toLocaleString()}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Current</p>
            <p style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>${Number(account.data?.currentBalance ?? 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card form">
        <label>
          Amount
          <input type="number" value={bankAction.amount} min={1} onChange={e => setBankAction({ ...bankAction, amount: Number(e.target.value) })} />
        </label>
        <label>
          Description
          <input value={bankAction.description} onChange={e => setBankAction({ ...bankAction, description: e.target.value })} />
        </label>
        <button onClick={() => deposit.mutate()} disabled={deposit.isPending || withdraw.isPending}>Deposit</button>
        <button className="button-secondary" onClick={() => withdraw.mutate()} disabled={deposit.isPending || withdraw.isPending}>Withdraw</button>
      </div>

      {/* Transaction history */}
      <h3>Recent Transactions</h3>
      <table>
        <thead>
          <tr><th>Posted</th><th>Type</th><th>Description</th><th>Channel</th><th>Amount</th><th>Balance After</th></tr>
        </thead>
        <tbody>
          {transactions.data?.slice(0, 12).map(t => (
            <tr key={t.transactionId}>
              <td>{new Date(t.postedAt).toLocaleString()}</td>
              <td>
                <span style={{ background: t.type === 'CREDIT' ? '#e8f4ee' : '#fde8e8', color: t.type === 'CREDIT' ? '#166534' : '#991b1b', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>
                  {t.type}
                </span>
              </td>
              <td>{t.description}</td>
              <td style={{ color: '#4a5a7a', fontSize: 13 }}>{t.channel}</td>
              <td style={{ fontWeight: 600, color: t.type === 'CREDIT' ? '#166534' : '#991b1b' }}>
                {t.type === 'DEBIT' ? '−' : '+'}${Number(t.amount).toLocaleString()}
              </td>
              <td>${Number(t.balanceAfter).toLocaleString()}</td>
            </tr>
          ))}
          {!transactions.data?.length && (
            <tr><td colSpan={6} style={{ textAlign: 'center', color: '#6b7280', padding: 28 }}>No transactions yet. Use Deposit or Withdraw above.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
