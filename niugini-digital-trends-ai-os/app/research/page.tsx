
'use client';

import { useState } from 'react';

export default function ResearchPage() {
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('Papua New Guinea');
  const [website, setWebsite] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [notes, setNotes] = useState('');
  const [opportunity, setOpportunity] = useState('');

  return (
    <main style={{
      padding: '30px',
      color: '#000000',
      background: '#ffffff',
      minHeight: '100vh'
    }}>
      <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>
        Business Research & Prospecting
      </h1>

      <p style={{ color: '#555', marginTop: '8px', marginBottom: '25px' }}>
        Research potential clients and identify digital marketing opportunities.
      </p>

      <section style={{
        maxWidth: '850px',
        padding: '24px',
        border: '1px solid #ddd',
        borderRadius: '10px'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
          Business Information
        </h2>

        <div style={{ display: 'grid', gap: '15px' }}>
          <label>
            Business Name *
            <input required value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              placeholder="Enter business name" style={inputStyle} />
          </label>

          <label>
            Location
            <input value={location}
              onChange={e => setLocation(e.target.value)}
              style={inputStyle} />
          </label>

          <label>
            Website URL
            <input value={website}
              onChange={e => setWebsite(e.target.value)}
              placeholder="https://example.com" style={inputStyle} />
          </label>

          <label>
            Facebook Page URL
            <input value={facebook}
              onChange={e => setFacebook(e.target.value)}
              placeholder="Facebook page link" style={inputStyle} />
          </label>

          <label>
            Instagram URL
            <input value={instagram}
              onChange={e => setInstagram(e.target.value)}
              placeholder="Instagram profile link" style={inputStyle} />
          </label>

          <label>
            LinkedIn URL
            <input value={linkedin}
              onChange={e => setLinkedin(e.target.value)}
              placeholder="LinkedIn profile link" style={inputStyle} />
          </label>

          <label>
            Online Presence Notes
            <textarea value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Describe the business's current online presence..."
              style={textAreaStyle} />
          </label>

          <label>
            Business Opportunity Summary
            <textarea value={opportunity}
              onChange={e => setOpportunity(e.target.value)}
              placeholder="Describe how Niugini Digital Trends could help..."
              style={textAreaStyle} />
          </label>
        </div>

        <button
          type="button"
          onClick={() => alert('Research form layout is ready. Saving will be added next.')}
          style={{
            marginTop: '20px',
            padding: '12px 22px',
            background: '#111827',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Save Research (Coming Next)
        </button>
      </section>
    </main>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  padding: '11px',
  marginTop: '6px',
  border: '1px solid #ccc',
  borderRadius: '6px',
  color: '#000',
  background: '#fff'
};

const textAreaStyle = {
  ...inputStyle,
  minHeight: '100px',
  resize: 'vertical' as const
};
