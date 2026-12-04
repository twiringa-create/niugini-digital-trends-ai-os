
'use client';

import { useEffect, useState } from 'react';
import type { FormEvent, CSSProperties } from 'react';
import { createClient } from '@/lib/supabase';

type LeadForm = {
  business_name: string;
  contact_name: string;
  email: string;
  phone: string;
  industry: string;
  website: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  status: string;
  notes: string;
  online_presence_notes: string;
  opportunity_summary: string;
};

type Lead = {
  id: string;
  business_name: string;
  source: string | null;
  score: number | null;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  industry: string | null;
  website: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  status: string;
  notes: string | null;
  online_presence_notes: string | null;
  opportunity_summary: string | null;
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

const emptyForm: LeadForm = {
  business_name: '',
  contact_name: '',
  email: '',
  phone: '',
  industry: '',
  website: '',
  facebook_url: '',
  instagram_url: '',
  linkedin_url: '',
  status: 'new',
  notes: '',
  online_presence_notes: '',
  opportunity_summary: '',
};(
};
// Automatic Lead Quality Scoring
function calculateLeadScore(lead: Partial<LeadForm>): number {
  let score = 0;

  if (lead.website?.trim()) score += 15;
  if (lead.facebook_url?.trim()) score += 15;
  if (lead.instagram_url?.trim()) score += 10;
  if (lead.linkedin_url?.trim()) score += 10;
  if (lead.email?.trim()) score += 15;
  if (lead.phone?.trim()) score += 15;
  if (lead.opportunity_summary?.trim()) score += 20;

  return score;
}

// Lead Priority Classification
function getLeadPriority(score: number): string {
  if (score >= 80) return 'High Priority';
  if (score >= 50) return 'Medium Priority';
  return 'Low Priority';
}
// Get saved score or calculate one for older leads
function getLeadScore(lead: Lead): number {
  return lead.score ?? calculateLeadScore({
    website: lead.website ?? '',
    facebook_url: lead.facebook_url ?? '',
    instagram_url: lead.instagram_url ?? '',
    linkedin_url: lead.linkedin_url ?? '',
    email: lead.email ?? '',
    phone: lead.phone ?? '',
    opportunity_summary: lead.opportunity_summary ?? '',
  });
}
const businessFields = [
  { key: 'business_name', label: 'Business Name', type: 'text', required: true },
  { key: 'contact_name', label: 'Contact Person', type: 'text' },
  { key: 'email', label: 'Email Address', type: 'email' },
  { key: 'phone', label: 'Phone Number', type: 'text' },
  { key: 'industry', label: 'Industry', type: 'text' },
  { key: 'website', label: 'Website URL', type: 'url' },
  { key: 'facebook_url', label: 'Facebook Page URL', type: 'url' },
  { key: 'instagram_url', label: 'Instagram URL', type: 'url' },
  { key: 'linkedin_url', label: 'LinkedIn URL', type: 'url' },
] as const;

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<LeadForm>(emptyForm);
  const [form, setForm] = useState<LeadForm>(emptyForm);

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
        business_name: form.business_name.trim(),
        score: calculateLeadScore(form),
        contact_name: form.contact_name.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        industry: form.industry.trim() || null,
        website: form.website.trim() || null,
        facebook_url: form.facebook_url.trim() || null,
        instagram_url: form.instagram_url.trim() || null,
        linkedin_url: form.linkedin_url.trim() || null,
        status: form.status,
        notes: form.notes.trim() || null,
        online_presence_notes: form.online_presence_notes.trim() || null,
        opportunity_summary: form.opportunity_summary.trim() || null,
        source: 'manual',
      });

      if (error) throw error;

      setForm(emptyForm);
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
      website: lead.website || '',
      facebook_url: lead.facebook_url || '',
      instagram_url: lead.instagram_url || '',
      linkedin_url: lead.linkedin_url || '',
      status: lead.status || 'new',
      notes: lead.notes || '',
      online_presence_notes: lead.online_presence_notes || '',
      opportunity_summary: lead.opportunity_summary || '',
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
          score: calculateLeadScore(editForm),
          contact_name: editForm.contact_name.trim() || null,
          email: editForm.email.trim() || null,
          phone: editForm.phone.trim() || null,
          industry: editForm.industry.trim() || null,
          website: editForm.website.trim() || null,
          facebook_url: editForm.facebook_url.trim() || null,
          instagram_url: editForm.instagram_url.trim() || null,
          linkedin_url: editForm.linkedin_url.trim() || null,
          status: editForm.status,
          notes: editForm.notes.trim() || null,
          online_presence_notes: editForm.online_presence_notes.trim() || null,
          opportunity_summary: editForm.opportunity_summary.trim() || null,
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

const filteredLeads = leads.filter((lead) => {
  const matchesSearch =
    `${lead.business_name} ${lead.contact_name ?? ''} ${lead.industry ?? ''} ${lead.website ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesSource =
    sourceFilter === 'all' || lead.source === sourceFilter;

  return matchesSearch && matchesSource;
});
  // Lead Source Summary Calculations
const totalLeads = leads.length;

const businessResearchLeads = leads.filter(
  (lead) => lead.source === 'Business Research'
).length;

const manualEntryLeads = leads.filter(
  (lead) => lead.source === 'manual'
).length;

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
    color: '#000000',
  };

  const tableCellStyle: CSSProperties = {
    padding: '13px 10px',
    borderBottom: '1px solid #e2e8f0',
    verticalAlign: 'top',
  };

  function renderLeadFields(
    values: LeadForm,
    setValues: (value: LeadForm) => void
  ) {
    return (
      <>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '15px',
        }}>
          {businessFields.map((field) => (
            <label key={field.key}>
              {field.label}
              <input
                type={field.type}
                required={"required" in field ? field.required : false}
                value={values[field.key]}
                onChange={(e) =>
                  setValues({ ...values, [field.key]: e.target.value })
                }
                style={inputStyle}
                placeholder={field.label}
              />
            </label>
          ))}

          <label>
            Lead Status
            <select
              value={values.status}
              onChange={(e) =>
                setValues({ ...values, status: e.target.value })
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
        </div>

        <h3 style={{ marginTop: '25px' }}>Business Research</h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '15px',
        }}>
          <label>
            Online Presence Notes
            <textarea
              value={values.online_presence_notes}
              onChange={(e) =>
                setValues({
                  ...values,
                  online_presence_notes: e.target.value,
                })
              }
              style={{ ...inputStyle, minHeight: '100px' }}
              placeholder="Review their website, social media activity, branding and online visibility..."
            />
          </label>

          <label>
            Business Opportunity Summary
            <textarea
              value={values.opportunity_summary}
              onChange={(e) =>
                setValues({
                  ...values,
                  opportunity_summary: e.target.value,
                })
              }
              style={{ ...inputStyle, minHeight: '100px' }}
              placeholder="What services could Niugini Digital Trends offer this business?"
            />
          </label>

          <label style={{ gridColumn: '1 / -1' }}>
            General Notes
            <textarea
              value={values.notes}
              onChange={(e) =>
                setValues({ ...values, notes: e.target.value })
              }
              style={{ ...inputStyle, minHeight: '80px' }}
              placeholder="Follow-up details, discussions and other information..."
            />
          </label>
        </div>
      </>
    );
  }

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
            Manage, research and track your prospective clients.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          style={buttonStyle}
        >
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
        <form
          onSubmit={addLead}
          style={{ ...cardStyle, marginBottom: '25px' }}
        >
          <h2>Add a New Business Lead</h2>

          {renderLeadFields(form, setForm)}

          <div style={{ marginTop: '20px' }}>
            <button
              type="submit"
              disabled={saving}
              style={{ ...buttonStyle, opacity: saving ? 0.6 : 1 }}
            >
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
          </div>
        </form>
      )}

      {editingId && (
        <form
          onSubmit={saveEditedLead}
          style={{
            ...cardStyle,
            marginBottom: '25px',
            border: '2px solid #2563eb',
          }}
        >
          <h2>Edit Business Lead</h2>
          <p style={{ color: '#64748b' }}>
            Update the business details, online presence and sales opportunity.
          </p>

          {renderLeadFields(editForm, setEditForm)}

          <div style={{ marginTop: '20px' }}>
            <button
              type="submit"
              disabled={saving}
              style={{ ...buttonStyle, opacity: saving ? 0.6 : 1 }}
            >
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
          </div>
        </form>
      )}
{/* Lead Source Summary Cards */}
<div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '25px',
  }}
>
  <div style={cardStyle}>
    <h3>Total Leads</h3>
    <p style={{ fontSize: '28px', fontWeight: 'bold' }}>
      {totalLeads}
    </p>
  </div>

  <div style={cardStyle}>
    <h3>Business Research</h3>
    <p style={{ fontSize: '28px', fontWeight: 'bold' }}>
      {businessResearchLeads}
    </p>
  </div>

  <div style={cardStyle}>
    <h3>Manual Entry</h3>
    <p style={{ fontSize: '28px', fontWeight: 'bold' }}>
      {manualEntryLeads}
    </p>
  </div>
</div>
      <section style={cardStyle}>
        <h2>Business Prospects</h2>

       {/* EXISTING: Search Box */}
<input
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search businesses, contacts, industries or websites..."
  style={{
    ...inputStyle,
    maxWidth: '450px',
    marginBottom: '20px',
  }}
/>

{/* NEW: Lead Source Filter */}
<select
  value={sourceFilter}
  onChange={(e) => setSourceFilter(e.target.value)}
  style={{
    ...inputStyle,
    maxWidth: '250px',
    marginBottom: '20px',
  }}
>
  <option value="all">All Lead Sources</option>
  <option value="Business Research">Business Research</option>
  <option value="manual">Manual Entry</option>
</select>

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
  'Source',
  'Contact',
  'Industry',
  'Phone',
  'Score',
  'Priority',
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

                      {lead.website && (
                        <>
                          <br />
                          <a
                            href={lead.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#2563eb', fontSize: '12px' }}
                          >
                            Visit Website
                          </a>
                        </>
                      )}

                      {lead.opportunity_summary && (
                        <p style={{
                          fontSize: '12px',
                          color: '#475569',
                          maxWidth: '260px',
                          marginBottom: 0,
                        }}>
                          <strong>Opportunity:</strong>{' '}
                          {lead.opportunity_summary}
                        </p>
                      )}
                    </td>
                    {/* NEW: Lead Source */}
<td style={tableCellStyle}>
  {lead.source === 'Business Research'
    ? 'Business Research'
    : lead.source === 'manual'
    ? 'Manual Entry'
    : lead.source || '—'}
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
  {getLeadScore(lead)} / 100
</td>

<td style={tableCellStyle}>
  {getLeadPriority(getLeadScore(lead))}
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
                          color: '#000000',
                        }}
                      >
                        {statusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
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
                        onClick={() =>
                          deleteLead(lead.id, lead.business_name)
                        }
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
