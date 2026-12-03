
'use client';

import { useState } from 'react';

type Lead = {
  id: number;
  business: string;
  contact: string;
  email: string;
  phone: string;
  industry: string;
  status: string;
  notes: string;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    business: '',
    contact: '',
    email: '',
    phone: '',
    industry: '',
    status: 'New',
    notes: '',
  });

  function addLead(e: React.FormEvent) {
    e.preventDefault();

    setLeads([
      ...leads,
      { ...form, id: Date.now() },
    ]);

    setForm({
      business: '',
      contact: '',
      email: '',
      phone: '',
      industry: '',
      status: 'New',
      notes: '',
    });

    setShowForm(false);
  }

  const filteredLeads = leads.filter((lead) =>
    `${lead.business} ${lead.contact} ${lead.industry}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const counts = {
    total: leads.length,
    new: leads.filter((lead) => lead.status === 'New').length,
    contacted: leads.filter((lead) => lead.status === 'Contacted').length,
    converted: leads.filter((lead) => lead.status === 'Converted').length,
  };

  return (
    <main style={{
      minHeight: '100vh',
      background: '#f5f7fb',
      padding: '35px',
      color: '#172033',
      fontFamily: 'Arial, sans-serif'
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
        marginTop: '25px'
      }}>
        <div>
          <p style={{ color: '#64748b', fontSize: '12px', fontWeight: 'bold' }}>
            NIUGINI DIGITAL TRENDS · CRM
          </p>
          <h1 style={{ fontSize: '32px', margin: '5px 0' }}>Lead Management</h1>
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
        margin: '30px 0'
      }}>
        {[
          ['Total Leads', counts.total],
          ['New Leads', counts.new],
          ['Contacted', counts.contacted],
          ['Converted', counts.converted],
        ].map(([label, value]) => (
          <div key={label} style={cardStyle}>
            <p style={{ color: '#64748b', margin: 0 }}>{label}</p>
            <h2 style={{ fontSize: '30px', margin: '10px 0 0' }}>{value}</h2>
          </div>
        ))}
      </section>

      {showForm && (
        <form onSubmit={addLead} style={{ ...cardStyle, marginBottom: '25px' }}>
          <h2>Add a New Business Lead</h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '15px'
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
                  required={key === 'business'}
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  style={inputStyle}
                  placeholder={label}
                />
              </label>
            ))}

            <label>
              Lead Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                style={inputStyle}
              >
                <option>New</option>
                <option>Contacted</option>
                <option>Interested</option>
                <option>Proposal Sent</option>
                <option>Converted</option>
                <option>Lost</option>
              </select>
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Notes
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                style={{ ...inputStyle, minHeight: '80px' }}
                placeholder="Business needs, follow-up details..."
              />
            </label>
          </div>

          <button type="submit" style={buttonStyle}>Save Lead</button>
          <button type="button" onClick={() => setShowForm(false)}
            style={{ ...buttonStyle, background: '#64748b', marginLeft: '10px' }}>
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
          style={{ ...inputStyle, maxWidth: '450px', marginBottom: '20px' }}
        />

        {filteredLeads.length === 0 ? (
          <p style={{ color: '#64748b' }}>
            No leads found yet. Click Add New Lead to get started.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr>
                  {['Business', 'Contact', 'Industry', 'Phone', 'Status'].map((heading) => (
                    <th key={heading} style={tableCellStyle}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td style={tableCellStyle}>
                      <strong>{lead.business}</strong>
                      <br />
                      <small>{lead.email}</small>
                    </td>
                    <td style={tableCellStyle}>{lead.contact || '—'}</td>
                    <td style={tableCellStyle}>{lead.industry || '—'}</td>
                    <td style={tableCellStyle}>{lead.phone || '—'}</td>
                    <td style={tableCellStyle}>
                      <span style={{
                        background: '#e0e7ff',
                        padding: '5px 9px',
                        borderRadius: '15px',
                        fontSize: '12px'
                      }}>
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  padding: '22px',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
};

const buttonStyle: React.CSSProperties = {
  background: '#1d4ed8',
  color: '#ffffff',
  padding: '12px 20px',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 'bold',
};

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  marginTop: '7px',
  border: '1px solid #cbd5e1',
  borderRadius: '7px',
  background: '#ffffff',
};

const tableCellStyle: React.CSSProperties = {
  padding: '13px 10px',
  borderBottom: '1px solid #e2e8f0',
};

