import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/payrollApi';

export default function Activity() {
  const qc = useQueryClient();
  const runs = useQuery({ queryKey: ['runs'], queryFn: api.runs });
  const transactions = useQuery({ queryKey: ['transactions'], queryFn: api.transactions });
  const webhook = useMutation({ mutationFn: api.webhookPaid, onSuccess: () => qc.invalidateQueries({ queryKey: ['runs'] }) });
  return <div><h1>Payroll + Banking Activity</h1><button onClick={()=>webhook.mutate()}>Send Mock Gusto payroll.paid Webhook</button>
    <h3>Payroll Runs</h3>
    <table><thead><tr><th>Pay Date</th><th>Gross</th><th>Status</th><th>Ledger</th></tr></thead><tbody>{runs.data?.map(r=><tr key={r.payrollRunId}><td>{r.payDate}</td><td>${Number(r.grossAmount).toLocaleString()}</td><td>{r.status}</td><td>{r.ledgerEntryId}</td></tr>)}</tbody></table>
    <h3>Checking Ledger</h3>
    <table><thead><tr><th>Posted</th><th>Type</th><th>Description</th><th>Amount</th><th>Balance After</th></tr></thead><tbody>{transactions.data?.map(t=><tr key={t.transactionId}><td>{new Date(t.postedAt).toLocaleString()}</td><td>{t.type}</td><td>{t.description}</td><td>{t.type === 'DEBIT' ? '-' : '+'}${Number(t.amount).toLocaleString()}</td><td>${Number(t.balanceAfter).toLocaleString()}</td></tr>)}</tbody></table>
  </div>
}
