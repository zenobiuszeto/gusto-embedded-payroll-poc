import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/payrollApi';

export default function PayrollSummary() {
  const qc = useQueryClient();
  const account = useQuery({ queryKey: ['account'], queryFn: api.account });
  const company = useQuery({ queryKey: ['company'], queryFn: api.company, retry: false });
  const runs = useQuery({ queryKey: ['runs'], queryFn: api.runs });
  const enable = useMutation({ mutationFn: api.createCompany, onSuccess: () => qc.invalidateQueries() });

  const totalGross = runs.data?.reduce((sum, r) => sum + Number(r.grossAmount), 0) ?? 0;
  const paidRuns = runs.data?.filter(r => r.status === 'PAID').length ?? 0;

  return (
    <div>
      <h1>Payroll Summary</h1>

      {/* Status banner */}
      {!company.data ? (
        <div className="hero" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h2 style={{ margin: '0 0 6px' }}>Embedded Payroll Not Yet Enabled</h2>
            <p style={{ margin: 0, fontSize: 14, color: '#4a5a7a' }}>Enable payroll to onboard employees and run payroll directly from your checking account.</p>
          </div>
          <button className="primary" onClick={() => enable.mutate()} disabled={enable.isPending}>
            {enable.isPending ? 'Enabling...' : 'Enable Embedded Payroll'}
          </button>
        </div>
      ) : (
        <div style={{ background: 'linear-gradient(135deg, #00175A 0%, #006FCF 100%)', borderRadius: 16, padding: '24px 28px', marginBottom: 24, color: 'white', boxShadow: '0 8px 32px rgba(0,23,90,0.22)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', transform: 'translate(70px,-70px)' }} />
          <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>Embedded Payroll · {company.data.businessName}</p>
          <h2 style={{ margin: '0 0 16px', fontSize: 22, fontWeight: 800 }}>{company.data.onboardingStatus}</h2>
          <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
            <div><p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Approval</p><p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{company.data.approvalStatus}</p></div>
            <div><p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Bank Verification</p><p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{company.data.bankVerificationStatus}</p></div>
            <div><p style={{ margin: 0, fontSize: 11, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Funding Account</p><p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{account.data?.accountId ?? '—'}</p></div>
          </div>
        </div>
      )}

      {/* Payroll stats */}
      <section className="grid">
        <div className="card">
          <span>Total Payroll Runs</span>
          <h2>{runs.data?.length ?? 0}</h2>
          <p style={{ fontSize: 13, margin: 0 }}>{paidRuns} paid</p>
        </div>
        <div className="card">
          <span>Total Gross Paid</span>
          <h2>${totalGross.toLocaleString()}</h2>
          <p style={{ fontSize: 13, margin: 0 }}>Across all submitted runs</p>
        </div>
        <div className="card">
          <span>Funding Account</span>
          <h2 style={{ fontSize: 18 }}>{account.data?.accountId ?? '—'}</h2>
          <p style={{ fontSize: 13, margin: 0 }}>Balance: ${Number(account.data?.availableBalance ?? 0).toLocaleString()}</p>
        </div>
      </section>

      {/* Recent payroll runs */}
      <h3>Recent Payroll Runs</h3>
      <table>
        <thead>
          <tr><th>Pay Date</th><th>Period</th><th>Gross</th><th>Taxes</th><th>Net</th><th>Status</th><th>Ledger Entry</th></tr>
        </thead>
        <tbody>
          {runs.data?.map(r => (
            <tr key={r.payrollRunId}>
              <td>{r.payDate}</td>
              <td style={{ fontSize: 13, color: '#4a5a7a' }}>{r.payPeriodStart} → {r.payPeriodEnd}</td>
              <td style={{ fontWeight: 600 }}>${Number(r.grossAmount).toLocaleString()}</td>
              <td>${Number(r.taxAmount).toLocaleString()}</td>
              <td>${Number(r.netAmount).toLocaleString()}</td>
              <td>
                <span style={{ background: r.status === 'PAID' ? '#e8f4ee' : r.status === 'SUBMITTED' ? '#e8f2fc' : '#f3f4f6', color: r.status === 'PAID' ? '#166534' : r.status === 'SUBMITTED' ? '#00175A' : '#374151', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>
                  {r.status}
                </span>
              </td>
              <td style={{ fontSize: 12, color: '#4a5a7a' }}>{r.ledgerEntryId ?? '—'}</td>
            </tr>
          ))}
          {!runs.data?.length && (
            <tr><td colSpan={7} style={{ textAlign: 'center', color: '#6b7280', padding: 28 }}>No payroll runs yet. Go to Run Payroll to get started.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
