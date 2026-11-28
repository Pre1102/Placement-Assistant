import React, { useEffect, useState } from 'react';
import { Building2, Plus, Pencil, Trash2, X } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import PageHeader from '../components/PageHeader';
import { getCompanies, createCompany, updateCompany, deleteCompany } from '../services/api';

const emptyCompany = {
  name: '',
  ctc: '',
  min_cgpa: '',
  max_backlogs: '',
  eligible_branches: '',
  roles: '',
  selection_process: '',
  doc_source: '',
};

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCompany);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const load = () => getCompanies().then(setCompanies).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCompany);
    setFormOpen(true);
  };

  const openEdit = (company) => {
    setEditing(company);
    setForm({
      name: company.name || '',
      ctc: company.ctc || '',
      min_cgpa: company.min_cgpa ?? '',
      max_backlogs: company.max_backlogs ?? '',
      eligible_branches: company.eligible_branches?.join(', ') || '',
      roles: company.roles?.join(', ') || '',
      selection_process: company.selection_process?.join(', ') || '',
      doc_source: company.doc_source || '',
    });
    setFormOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      ctc: form.ctc || null,
      min_cgpa: form.min_cgpa === '' ? null : Number(form.min_cgpa),
      max_backlogs: form.max_backlogs === '' ? null : Number(form.max_backlogs),
      eligible_branches: form.eligible_branches.split(',').map((v) => v.trim()).filter(Boolean),
      roles: form.roles.split(',').map((v) => v.trim()).filter(Boolean),
      selection_process: form.selection_process.split(',').map((v) => v.trim()).filter(Boolean),
      doc_source: form.doc_source,
    };
    try {
      if (editing) await updateCompany(editing.id, payload);
      else await createCompany(payload);
      setEditing(null);
      setForm(emptyCompany);
      setFormOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (company) => {
    if (!window.confirm(`Delete ${company.name}?`)) return;
    await deleteCompany(company.id);
    await load();
  };

  return (
    <div className="mx-auto max-w-[1240px]">
      <PageHeader
        title="Company Drives"
        description="Create, update and remove persistent company records"
        icon={Building2}
        actions={<Button onClick={() => openCreate()}><Plus className="mr-2 w-4 h-4" />Add company</Button>}
      />
      {loading ? <p className="text-sm text-slate-500">Loading companies...</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((company) => (
            <Card key={company.id}>
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="font-bold text-slate-900">{company.name}</h2><p className="mt-1 text-xs text-slate-500">{company.roles?.join(', ') || 'Role not specified'}</p></div>
                <div className="flex items-center gap-1">
                  <button aria-label={`Edit ${company.name}`} onClick={() => openEdit(company)} className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"><Pencil className="w-4 h-4" /></button>
                  <button aria-label={`Delete ${company.name}`} onClick={() => remove(company)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-xs">
                <Badge variant="emerald">{company.ctc || 'CTC not specified'}</Badge>
                <span className="text-slate-500">CGPA ≥ {company.min_cgpa ?? 'N/A'} · Backlogs ≤ {company.max_backlogs ?? 'N/A'}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950">{editing ? 'Edit company' : 'Add company'}</h2>
              <button onClick={() => { setFormOpen(false); setEditing(null); setForm(emptyCompany); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={save} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {[
                ['name', 'Company name'],
                ['ctc', 'CTC or package'],
                ['min_cgpa', 'Minimum CGPA'],
                ['max_backlogs', 'Maximum backlogs'],
                ['eligible_branches', 'Eligible branches (comma separated)'],
                ['roles', 'Roles (comma separated)'],
                ['selection_process', 'Selection rounds (comma separated)'],
                ['doc_source', 'Document source'],
              ].map(([key, label]) => (
                <label key={key} className={key === 'eligible_branches' || key === 'selection_process' ? 'sm:col-span-2' : ''}>
                  <span className="mb-1 block font-bold text-slate-700">{label}</span>
                  <input required={key === 'name'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="h-10 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500" />
                </label>
              ))}
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <Button variant="secondary" type="button" onClick={() => { setFormOpen(false); setEditing(null); setForm(emptyCompany); }}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save company'}</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
