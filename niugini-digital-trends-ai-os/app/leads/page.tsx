
'use client';

import { useEffect, useState } from 'react';
import type { FormEvent, CSSProperties } from 'react';
import { createClient } from '@/lib/supabase';

type Lead = {
  id: string;
  business_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  industry: string | null;
  status: string;
  notes: string | null;
  created_at: string;
};

const statusOptions = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'interested', label: 'Interested' },
  { value: 'proposal_sent', label: 'Proposal Sent' },
  { value: 'converted', label: 'Converted' },
  { value: 'lost', label: 'Lost' },
];

const emptyForm = {
  business_name: '',
  contact_name: '',
  email: '',
  phone: '',
  industry: '',
  status: 'new',
  notes: '',
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const [form, setForm] = useState({
    business: '',
    contact: '',
    email: '',
    phone: '',
    industry: '',
    status: 'new',
    notes: '',
  });

  async function loadLeads() {
    setLoading(true);
    setMessage('');

    try {
      const supabase = createClient();

      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error('Please sign in to view your leads.');

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setLeads((data ?? []) as Lead[]);
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function addLead(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const supabase = createClient();

      const { error } = await supabase.from('leads').insert({
        business_name: form.business.trim(),
        contact_name: form.contact.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        industry: form.industry.trim() || null,
        status: form.status,
        notes: form.notes.trim() || null,
        source: 'manual',
      });

      if (error) throw error;

      setForm({
        business: '',
        contact: '',
        email: '',
        phone: '',
        industry: '',
        status: 'new',
        notes: '',
      });

      setShowForm(false);
      setMessage('Lead saved successfully.');
      await loadLeads();
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    setMessage('');

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('leads')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      setLeads((current) =>
        current.map((lead) =>
          lead.id === id ? { ...lead, status } : lead
        )
      );

      setMessage('Lead status updated.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }
async function deleteLead(id: string, businessName: string) {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete ${businessName}?`
  );

  if (!confirmed) return;

  setMessage('');

  try {
    const supabase = createClient();

    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('id', id);

    if (error) throw error;

    setMessage(`${businessName} deleted successfully.`);
    await loadLeads();
  } catch (err) {
    setMessage((err as Error).message);
  }
}
  function startEditing(lead: Lead) {
    setEditingId(lead.id);
    setEditForm({
      business_name: lead.business_name || '',
      contact_name: lead.contact_name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      industry: lead.industry || '',
      status: lead.status || 'new',
      notes: lead.notes || '',
    });

    setMessage('');
  }

  async function saveEditedLead(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingId || !editForm.business_name.trim()) {
      setMessage('Business name is required.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('leads')
        .update({
          business_name: editForm.business_name.trim(),
          contact_name: editForm.contact_name.trim() || null,
          email: editForm.email.trim() || null,
          phone: editForm.phone.trim() || null,
          industry: editForm.industry.trim() || null,
          status: editForm.status,
          notes: editForm.notes.trim() || null,
        })
        .eq('id', editingId);

      if (error) throw error;

      setEditingId(null);
      setEditForm(emptyForm);
      setMessage('Lead updated successfully.');

      await loadLeads();
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const filteredLeads = leads.filter((lead) =>
    `${lead.business_name} ${lead.contact_name ?? ''} ${lead.industry ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const counts = {
    total: leads.length,
    new: leads.filter((lead) => lead.status === 'new').length,
    contacted: leads.filter((lead) => lead.status === 'contacted').length,
    converted: leads.filter((lead) => lead.status === 'converted').length,
  };

  const cardStyle: CSSProperties = {
    background: '#ffffff',
    padding: '22px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
  };

  const buttonStyle: CSSProperties = {
    background: '#1d4ed8',
    color: '#ffffff',
    padding: '12px 20px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  };

  const inputStyle: CSSProperties = {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px',
    marginTop: '7px',
    border: '1px solid #cbd5e1',
    borderRadius: '7px',
    background: '#ffffff',
  };

  const tableCellStyle: CSSProperties = {
    padding: '13px 10px',
    borderBottom: '1px solid #e2e8f0',
    verticalAlign: 'top',
  };

  return (
    <main style={{
      minHeight: '100vh',
      background: '#f5f7fb',
      padding: '35px',
     color: '#000000',
      fontFamily: 'Arial, sans-serif',
    }}>
      <a href="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
        ← Back to Dashboard
      </a>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginTop: '25px',
      }}>
        <div>
          <p style={{ color: '#64748b', fontSize: '12px', fontWeight: 'bold' }}>
            NIUGINI DIGITAL TRENDS · CRM
          </p>
          <h1 style={{ fontSize: '32px', margin: '5px 0' }}>
            Lead Management
          </h1>
          <p style={{ color: '#64748b' }}>
            Manage and track your prospective clients.
          </p>
        </div>

        <button onClick={() => setShowForm(!showForm)} style={buttonStyle}>
          + Add New Lead
        </button>
      </div>

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        margin: '30px 0',
      }}>
        {[
          ['Total Leads', counts.total],
          ['New Leads', counts.new],
          ['Contacted', counts.contacted],
          ['Converted', counts.converted],
        ].map(([label, value]) => (
          <div key={label} style={cardStyle}>
            <p style={{ color: '#64748b', margin: 0 }}>{label}</p>
            <h2 style={{ fontSize: '30px', margin: '10px 0 0' }}>
              {value}
            </h2>
          </div>
        ))}
      </section>

      {showForm && (
        <form onSubmit={addLead} style={{
          ...cardStyle,
          marginBottom: '25px',
        }}>
          <h2>Add a New Business Lead</h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '15px',
          }}>
            {[
              ['business', 'Business Name'],
              ['contact', 'Contact Person'],
              ['email', 'Email Address'],
              ['phone', 'Phone Number'],
              ['industry', 'Industry'],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type={key === 'email' ? 'email' : 'text'}
                  required={key === 'business'}
                  value={form[key as keyof typeof form]}
                  onChange={(e) =>
                    setForm({ ...form, [key]: e.target.value })
                  }
                  style={inputStyle}
                  placeholder={label}
                />
              </label>
            ))}

            <label>
              Lead Status
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
                style={inputStyle}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Notes
              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
                style={{ ...inputStyle, minHeight: '80px' }}
                placeholder="Business needs, follow-up details..."
              />
            </label>
          </div>

          <button type="submit" disabled={saving} style={{
            ...buttonStyle,
            opacity: saving ? 0.6 : 1,
          }}>
            {saving ? 'Saving...' : 'Save Lead'}
          </button>

          <button
            type="button"
            onClick={() => setShowForm(false)}
            style={{
              ...buttonStyle,
              background: '#64748b',
              marginLeft: '10px',
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {editingId && (
        <form onSubmit={saveEditedLead} style={{
          ...cardStyle,
          marginBottom: '25px',
          border: '2px solid #2563eb',
        }}>
          <h2>Edit Business Lead</h2>
          <p style={{ color: '#64748b' }}>
            Update the business and contact information below.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '15px',
          }}>
            {[
              ['business_name', 'Business Name'],
              ['contact_name', 'Contact Person'],
              ['email', 'Email Address'],
              ['phone', 'Phone Number'],
              ['industry', 'Industry'],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type={key === 'email' ? 'email' : 'text'}
                  required={key === 'business_name'}
                  value={editForm[key as keyof typeof editForm]}
                  onChange={(e) =>
                    setEditForm({ ...editForm, [key]: e.target.value })
                  }
                  style={inputStyle}
                  placeholder={label}
                />
              </label>
            ))}

            <label>
              Lead Status
              <select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({ ...editForm, status: e.target.value })
                }
                style={inputStyle}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Notes
              <textarea
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm({ ...editForm, notes: e.target.value })
                }
                style={{ ...inputStyle, minHeight: '100px' }}
                placeholder="Business needs, follow-up details..."
              />
            </label>
          </div>

          <button type="submit" disabled={saving} style={{
            ...buttonStyle,
            opacity: saving ? 0.6 : 1,
          }}>
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setEditForm(emptyForm);
            }}
            style={{
              ...buttonStyle,
              background: '#64748b',
              marginLeft: '10px',
            }}
          >
            Cancel
          </button>
        </form>
      )}

      <section style={cardStyle}>
        <h2>Business Prospects</h2>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search businesses, contacts or industries..."
          style={{
            ...inputStyle,
            maxWidth: '450px',
            marginBottom: '20px',
          }}
        />

        {message && (
          <p style={{ color: '#2563eb', marginBottom: '15px' }}>
            {message}
          </p>
        )}

        {loading ? (
          <p>Loading your business leads...</p>
        ) : filteredLeads.length === 0 ? (
          <p style={{ color: '#64748b' }}>
            No leads found yet. Click Add New Lead to get started.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
            }}>
              <thead>
                <tr>
                  {[
                    'Business',
                    'Contact',
                    'Industry',
                    'Phone',
                    'Status',
                    'Actions',
                  ].map((heading) => (
                    <th key={heading} style={tableCellStyle}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td style={tableCellStyle}>
                      <strong>{lead.business_name}</strong>
                      <br />
                      <small>{lead.email || 'No email recorded'}</small>
                    </td>

                    <td style={tableCellStyle}>
                      {lead.contact_name || '—'}
                    </td>

                    <td style={tableCellStyle}>
                      {lead.industry || '—'}
                    </td>

                    <td style={tableCellStyle}>
                      {lead.phone || '—'}
                    </td>

                    <td style={tableCellStyle}>
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          updateStatus(lead.id, e.target.value)
                        }
                        style={{
                          padding: '7px',
                          border: '1px solid #cbd5e1',
                          borderRadius: '7px',
                          background: '#ffffff',
                        }}
                      >
                        {statusOptions.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>

                   <td style={tableCellStyle}>
  <button
    type="button"
    onClick={() => startEditing(lead)}
    style={{
      ...buttonStyle,
      padding: '8px 14px',
      fontSize: '13px',
    }}
  >
    Edit
  </button>

  <button
    type="button"
    onClick={() => deleteLead(lead.id, lead.business_name)}
    style={{
      ...buttonStyle,
      background: '#dc2626',
      padding: '8px 14px',
      fontSize: '13px',
      marginLeft: '8px',
    }}
  >
    Delete
  </button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer style={{
        marginTop: '30px',
        color: '#64748b',
        fontSize: '13px',
      }}>
        Niugini Digital Trends · Papua New Guinea · PGK
      </footer>
    </main>
  );
}
