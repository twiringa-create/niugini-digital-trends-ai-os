
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase';

export default function ResearchPage() {
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('Papua New Guinea');
  const [website, setWebsite] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
const [linkedin, setLinkedin] = useState('');
const [email, setEmail] = useState('');
const [phone, setPhone] = useState('');
const [notes, setNotes] = useState('');
  const [opportunity, setOpportunity] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setErrorMessage('');

    try {
      const supabase = createClient();

      const { error } = await supabase.from('leads').insert({
        business_name: businessName.trim(),
        score:
  (website.trim() ? 15 : 0) +
  (facebook.trim() ? 15 : 0) +
  (instagram.trim() ? 10 : 0) +
  (linkedin.trim() ? 10 : 0) +
  (email.trim() ? 15 : 0) +
  (phone.trim() ? 15 : 0) +
  (opportunity.trim() ? 20 : 0),
        country: 'Papua New Guinea',
        region: location.trim(),
        website: website.trim() || null,
        facebook_url: facebook.trim() || null,
        instagram_url: instagram.trim() || null,
       linkedin_url: linkedin.trim() || null,
email: email.trim() || null,
phone: phone.trim() || null,
notes: notes.trim() || null,
        opportunity_summary: opportunity.trim() || null,
        source: 'Business Research',
        status: 'new',
      });

      if (error) {
        throw error;
      }

      setMessage('Business research saved successfully! The business has been added to your Leads.');
      setBusinessName('');
      setWebsite('');
      setFacebook('');
      setInstagram('');
     setLinkedin('');
setEmail('');
setPhone('');
setNotes('');
      setOpportunity('');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save the research. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '11px',
    marginTop: '6px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    color: '#000',
    background: '#fff',
    boxSizing: 'border-box' as const,
  };

  const textAreaStyle = {
    ...inputStyle,
    minHeight: '100px',
    resize: 'vertical' as const,
  };

  return (
    <main style={{
      padding: '30px',
      color: '#000',
      background: '#fff',
      minHeight: '100vh'
    }}>
      <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>
        Business Research & Prospecting
      </h1>

      <p style={{ color: '#555', marginTop: '8px', marginBottom: '25px' }}>
        Research potential clients and identify digital marketing opportunities.
      </p>

      <form
        onSubmit={handleSave}
        style={{
          maxWidth: '850px',
          padding: '24px',
          border: '1px solid #ddd',
          borderRadius: '10px'
        }}
      >
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
          Business Information
        </h2>

        <div style={{ display: 'grid', gap: '15px' }}>
          <label>
            Business Name *
            <input
              required
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              placeholder="Enter business name"
              style={inputStyle}
            />
          </label>

          <label>
            Location / Province
            <input
              value={location}
              onChange={e => setLocation(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label>
            Website URL
            <input
              type="url"
              value={website}
              onChange={e => setWebsite(e.target.value)}
              placeholder="https://example.com"
              style={inputStyle}
            />
          </label>

          <label>
            Facebook Page URL
            <input
              type="url"
              value={facebook}
              onChange={e => setFacebook(e.target.value)}
              placeholder="Facebook page link"
              style={inputStyle}
            />
          </label>

          <label>
            Instagram URL
            <input
              type="url"
              value={instagram}
              onChange={e => setInstagram(e.target.value)}
              placeholder="Instagram profile link"
              style={inputStyle}
            />
          </label>

          <label>
            LinkedIn URL
            <input
              type="url"
              value={linkedin}
              onChange={e => setLinkedin(e.target.value)}
              placeholder="LinkedIn profile link"
              style={inputStyle}
            />
          </label>
          <label>
  Contact Email
  <input
    type="email"
    value={email}
    onChange={e => setEmail(e.target.value)}
    placeholder="Business email address"
    style={inputStyle}
  />
</label>

<label>
  Phone Number
  <input
    type="text"
    value={phone}
    onChange={e => setPhone(e.target.value)}
    placeholder="Business contact number"
    style={inputStyle}
  />
</label>

          <label>
            Online Presence Notes
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Describe the business's current online presence..."
              style={textAreaStyle}
            />
          </label>

          <label>
            Business Opportunity Summary
            <textarea
              value={opportunity}
              onChange={e => setOpportunity(e.target.value)}
              placeholder="Describe how Niugini Digital Trends could help..."
              style={textAreaStyle}
            />
          </label>
        </div>

        {message && (
          <p style={{ color: 'green', marginTop: '18px' }}>{message}</p>
        )}

        {errorMessage && (
          <p style={{ color: 'red', marginTop: '18px' }}>{errorMessage}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          style={{
            marginTop: '20px',
            padding: '12px 22px',
            background: saving ? '#777' : '#111827',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: saving ? 'not-allowed' : 'pointer'
          }}
        >
          {saving ? 'Saving...' : 'Save Research to Leads'}
        </button>
      </form>
    </main>
  );
}
