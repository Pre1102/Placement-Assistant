import React, { useEffect, useState } from 'react';
import { Users, Search, UserPlus, X } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import Badge from '../components/Badge';
import { getAdminStudents, updateStudentStatus, getAdminUsers, createAdminUser } from '../services/api';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [admins, setAdmins] = useState([]);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '' });
  const [adminError, setAdminError] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const load = () => Promise.all([getAdminStudents(), getAdminUsers()])
    .then(([studentRows, adminRows]) => { setStudents(studentRows); setAdmins(adminRows); })
    .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const submitAdmin = async (event) => {
    event.preventDefault();
    setAdminError('');
    setCreatingAdmin(true);
    try {
      await createAdminUser(adminForm);
      setAdminForm({ name: '', email: '', password: '' });
      setShowCreateAdmin(false);
      await load();
    } catch (error) {
      setAdminError(error.response?.data?.detail || 'Could not create administrator account.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const filtered = students.filter((student) =>
    `${student.name} ${student.email} ${student.branch || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1240px]">
      <PageHeader
        title="Student Management"
        description="Review student accounts and provision administrator access"
        icon={Users}
        actions={<Button onClick={() => setShowCreateAdmin(true)}><UserPlus className="mr-2 h-4 w-4" />Create admin account</Button>}
      />
      <Card className="mb-5">
        <h2 className="text-sm font-bold text-slate-900">Administrator accounts</h2>
        <p className="mt-1 text-xs text-slate-500">Only signed-in administrators can create additional admin accounts.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {admins.map((admin) => <Badge key={admin.id} variant="slate">{admin.name} · {admin.email}</Badge>)}
        </div>
      </Card>
      <Card className="p-0 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students" className="h-12 flex-1 outline-none text-sm" />
        </div>
        {loading ? <p className="p-6 text-sm text-slate-500">Loading students...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Branch</th><th className="px-4 py-3">CGPA</th><th className="px-4 py-3">Backlogs</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((student) => (
                  <tr key={student.id}>
                    <td className="px-4 py-3"><p className="font-bold text-slate-900">{student.name}</p><p className="text-xs text-slate-500">{student.email}</p></td>
                    <td className="px-4 py-3">{student.branch || 'Not set'}</td>
                    <td className="px-4 py-3">{student.cgpa ?? 'Not set'}</td>
                    <td className="px-4 py-3">{student.backlogs ?? 'Not set'}</td>
                    <td className="px-4 py-3">
                      <button onClick={async () => { await updateStudentStatus(student.id, student.account_status === 'active' ? 'inactive' : 'active'); load(); }}>
                        <Badge variant={student.account_status === 'active' ? 'emerald' : 'rose'}>{student.account_status}</Badge>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {showCreateAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-labelledby="create-admin-title">
          <Card className="w-full max-w-md p-6">
            <div className="mb-5 flex items-center justify-between">
              <div><h2 id="create-admin-title" className="text-lg font-bold text-slate-950">Create administrator</h2><p className="mt-1 text-xs text-slate-500">New account receives admin access.</p></div>
              <button onClick={() => setShowCreateAdmin(false)} aria-label="Close dialog" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            {adminError && <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-xs text-rose-800">{adminError}</p>}
            <form onSubmit={submitAdmin} className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">Full name<input required value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
              <label className="block text-xs font-bold text-slate-700">Email<input type="email" required value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
              <label className="block text-xs font-bold text-slate-700">Initial password<input type="password" minLength={8} required value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-normal" /></label>
              <div className="flex justify-end pt-2"><Button type="submit" disabled={creatingAdmin}>{creatingAdmin ? 'Creating...' : 'Create account'}</Button></div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
