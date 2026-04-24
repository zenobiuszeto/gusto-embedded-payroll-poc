import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/payrollApi';

export default function Transfers() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ toCustomerId: 'demo-business-002', amount: 500, description: 'Inter-account liquidity transfer' });
  const sender = useQuery({ queryKey: ['account'], queryFn: api.account });
  const recipient = useQuery({ queryKey: ['recipient-account', form.toCustomerId], queryFn: () => api.accountById(form.toCustomerId), enabled: !!form.toCustomerId });
  const transfer = useMutation({
    mutationFn: () => api.transfer(form.toCustomerId, form.amount, form.description),
    onSuccess: () => {
      qc.invalidateQueries();
    }
  });

  return <div>
    <h1>Business Transfers</h1>
    <div className="card form">
      <label>
        To Customer ID
        <input value={form.toCustomerId} onChange={e => setForm({ ...form, toCustomerId: e.target.value })} />
      </label>
      <label>
        Amount
        <input type="number" min={1} value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
      </label>
      <label>
        Description
        <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
      </label>
      <button onClick={() => transfer.mutate()} disabled={transfer.isPending}>Send Transfer</button>
    </div>

    <section className="grid">
      <div className="card">
        <span>Source Balance</span>
        <h2>${Number(sender.data?.availableBalance ?? 0).toLocaleString()}</h2>
        <p>{sender.data?.customerId}</p>
      </div>
      <div className="card">
        <span>Destination Balance</span>
        <h2>${Number(recipient.data?.availableBalance ?? 0).toLocaleString()}</h2>
        <p>{recipient.data?.customerId ?? 'Enter a customer ID'}</p>
      </div>
    </section>

    {transfer.data && (
      <div className="hero">
        <h2>Transfer Completed</h2>
        <p>Transfer ID: {transfer.data.transferId}</p>
        <p>Debit Transaction: {transfer.data.debitTransaction.transactionId}</p>
        <p>Credit Transaction: {transfer.data.creditTransaction.transactionId}</p>
      </div>
    )}
  </div>;
}
