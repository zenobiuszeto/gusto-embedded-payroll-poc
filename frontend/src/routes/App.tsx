import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import Employees from '../pages/Employees';
import RunPayroll from '../pages/RunPayroll';
import Activity from '../pages/Activity';
import Transfers from '../pages/Transfers';

export default function App() {
  return <BrowserRouter>
    <div className="shell">
      <aside><h2>Harbor Bank</h2><NavLink to="/">Checking Overview</NavLink><NavLink to="/transfers">Transfers</NavLink><NavLink to="/employees">Payroll Employees</NavLink><NavLink to="/run">Run Payroll</NavLink><NavLink to="/activity">Activity Feed</NavLink></aside>
      <main><Routes><Route path="/" element={<Dashboard/>}/><Route path="/transfers" element={<Transfers/>}/><Route path="/employees" element={<Employees/>}/><Route path="/run" element={<RunPayroll/>}/><Route path="/activity" element={<Activity/>}/></Routes></main>
    </div>
  </BrowserRouter>
}
