import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/payrollApi';

export default function Employees() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ firstName: 'Ava', lastName: 'Patel', annualSalary: 120000 });
  const employees = useQuery({ queryKey: ['employees'], queryFn: api.employees });
  const add = useMutation({ mutationFn: api.addEmployee, onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }) });

  return <div><h1>Employee Onboarding</h1>
    <div className="card form">
      <label>First Name<input value={form.firstName} onChange={e=>setForm({...form, firstName:e.target.value})}/></label>
      <label>Last Name<input value={form.lastName} onChange={e=>setForm({...form, lastName:e.target.value})}/></label>
      <label>Annual Salary<input type="number" value={form.annualSalary} onChange={e=>setForm({...form, annualSalary:Number(e.target.value)})}/></label>
      <button onClick={()=>add.mutate(form)} disabled={add.isPending}>Add Employee</button>
    </div>
    <table><thead><tr><th>Name</th><th>Salary</th><th>Status</th></tr></thead><tbody>{employees.data?.map(e=><tr key={e.employeeId}><td>{e.firstName} {e.lastName}</td><td>${Number(e.annualSalary).toLocaleString()}</td><td>{e.onboardingStatus}</td></tr>)}</tbody></table>
  </div>
}
