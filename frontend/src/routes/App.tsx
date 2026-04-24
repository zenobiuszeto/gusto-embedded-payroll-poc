import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import AccountSummary from '../pages/AccountSummary';
import PayrollSummary from '../pages/PayrollSummary';
import Employees from '../pages/Employees';
import RunPayroll from '../pages/RunPayroll';
import Activity from '../pages/Activity';
import Transfers from '../pages/Transfers';

export default function App() {
  return (
    <BrowserRouter>
      <div className="shell">
        <aside>
          <h2>American Express Business</h2>
          <p style={{ margin: '0 0 14px', fontSize: 11, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Banking</p>
          <NavLink to="/">Account Summary</NavLink>
          <NavLink to="/transfers">Transfers</NavLink>
          <p style={{ margin: '16px 0 10px', fontSize: 11, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Payroll</p>
          <NavLink to="/payroll">Payroll Summary</NavLink>
          <NavLink to="/employees">Employees</NavLink>
          <NavLink to="/run">Run Payroll</NavLink>
          <NavLink to="/activity">Activity Feed</NavLink>
        </aside>
        <main>
          <Routes>
            <Route path="/" element={<AccountSummary />} />
            <Route path="/transfers" element={<Transfers />} />
            <Route path="/payroll" element={<PayrollSummary />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/run" element={<RunPayroll />} />
            <Route path="/activity" element={<Activity />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
