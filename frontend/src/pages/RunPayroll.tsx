import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/payrollApi';

export default function RunPayroll() {
  const qc = useQueryClient();
  const [payrollWindow, setPayrollWindow] = useState({
    payPeriodStart: '2026-04-01',
    payPeriodEnd: '2026-04-15',
    payDate: '2026-04-30'
  });
  const preview = useQuery({ queryKey: ['preview', payrollWindow], queryFn: () => api.preview(payrollWindow) });
  const submit = useMutation({ mutationFn: () => api.submit(payrollWindow), onSuccess: () => qc.invalidateQueries() });

  return <div><h1>Run Payroll</h1>
    <div className="card form">
      <label>
        Period Start
        <input type="date" value={payrollWindow.payPeriodStart} onChange={e => setPayrollWindow({ ...payrollWindow, payPeriodStart: e.target.value })} />
      </label>
      <label>
        Period End
        <input type="date" value={payrollWindow.payPeriodEnd} onChange={e => setPayrollWindow({ ...payrollWindow, payPeriodEnd: e.target.value })} />
      </label>
      <label>
        Pay Date
        <input type="date" value={payrollWindow.payDate} onChange={e => setPayrollWindow({ ...payrollWindow, payDate: e.target.value })} />
      </label>
    </div>
    <section className="grid">
      <div className="card"><span>Gross Payroll</span><h2>${Number(preview.data?.grossAmount ?? 0).toLocaleString()}</h2></div>
      <div className="card"><span>Taxes</span><h2>${Number(preview.data?.taxAmount ?? 0).toLocaleString()}</h2></div>
      <div className="card"><span>Net Payroll</span><h2>${Number(preview.data?.netAmount ?? 0).toLocaleString()}</h2></div>
    </section>
    <button className="primary" onClick={()=>submit.mutate()} disabled={submit.isPending || !preview.data}>Submit Payroll and Debit Checking</button>
    {submit.data && <div className="hero"><h2>Submitted</h2><p>Status: {submit.data.status}</p><p>Ledger Entry: {submit.data.ledgerEntryId}</p></div>}
  </div>
}
