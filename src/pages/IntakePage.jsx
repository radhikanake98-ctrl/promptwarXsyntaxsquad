import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  Users,
  Wallet,
  Flame,
  Hammer,
  BrainCircuit,
  ArrowRight,
  Plus,
  MapPin,
  Clock
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import {
  EVENT_TYPES,
  PRIORITY_MODES,
  PRESET_BRIEFS,
  formatMoney
} from '../engine/agentTrioEngine';

export default function IntakePage() {
  const { brief, setBrief, team, addTeamMember, launchAgentTrio } = useEvent();
  const [newTeammateName, setNewTeammateName] = useState('');
  const [newTeammateRole, setNewTeammateRole] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const updateField = (field, value) => {
    setBrief((prev) => ({ ...prev, [field]: value }));
  };

  const applyPreset = (preset) => {
    setBrief({ ...preset.brief });
    setErrorMsg('');
  };

  const handleSelectType = (typeObj) => {
    setBrief((prev) => ({
      ...prev,
      eventType: typeObj.id,
      formality: typeObj.defaultFormality
    }));
  };

  const handleAddMate = (e) => {
    e.preventDefault();
    if (!newTeammateName.trim()) return;
    addTeamMember(newTeammateName, newTeammateRole);
    setNewTeammateName('');
    setNewTeammateRole('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!brief.title.trim()) {
      setErrorMsg('Enter an event name.');
      return;
    }
    if (!brief.date) {
      setErrorMsg('Pick an event date.');
      return;
    }
    if (Number(brief.budget) < 500) {
      setErrorMsg('Budget must be at least ₹500.');
      return;
    }
    if (Number(brief.guests) < 2) {
      setErrorMsg('Guests must be at least 2.');
      return;
    }
    setErrorMsg('');
    launchAgentTrio({ ...brief, currency: 'INR' });
  };

  const perGuest = Math.round((Number(brief.budget) || 0) / Math.max(1, Number(brief.guests) || 1));
  const previewMin = Math.round((Number(brief.budget) || 0) * 0.78);
  const previewMax = Math.round((Number(brief.budget) || 0) * 0.96);

  return (
    <div>
      {/* Minimal Header */}
      <div className="page-header" style={{ alignItems: 'center' }}>
        <div>
          <div className="eyebrow">
            <Sparkles size={13} /> Step 1 · Event Brief
          </div>
          <h1 className="page-title">Plan Smart with The Agent Trio</h1>
          <p className="page-lead">
            Schedule, ₹ budget bounds, small tasks & team balance — built in seconds.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)' }}>PRESETS:</span>
          {PRESET_BRIEFS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => applyPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact 3-Agent Strip */}
      <div className="grid-3" style={{ marginBottom: 22 }}>
        <div className="agent-card mastermind" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong className="serif" style={{ fontSize: 17 }}>MASTERMIND</strong>
            <span className="badge badge-emerald"><BrainCircuit size={12} /> Breaks & Assigns</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
            Splits phases and balances team load.
          </p>
        </div>

        <div className="agent-card workhorse" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong className="serif" style={{ fontSize: 17 }}>WORKHORSE</strong>
            <span className="badge badge-ochre"><Hammer size={12} /> Executes</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
            Builds timeline, ₹ split & checklist.
          </p>
        </div>

        <div className="agent-card advocate" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong className="serif" style={{ fontSize: 17 }}>DEVIL’S ADVOCATE</strong>
            <span className="badge badge-burgundy"><Flame size={12} /> Audits & Returns</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
            Flags risks & sends flaws back to fix.
          </p>
        </div>
      </div>

      {/* Main Form + Minimal Sidebar */}
      <form onSubmit={handleSubmit} className="grid-sidebar">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="event-title">Event Name</label>
              <input
                id="event-title"
                className="input"
                type="text"
                value={brief.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g., Aurelia College Fest"
                required
              />
            </div>

            <div className="field-group">
              <span className="field-label">Mode</span>
              <div className="segmented" role="group" aria-label="Event Mode">
                <button
                  type="button"
                  className={`segmented-btn ${brief.formality === 'official' ? 'active' : ''}`}
                  onClick={() => updateField('formality', 'official')}
                >
                  Official
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${brief.formality === 'unofficial' ? 'active' : ''}`}
                  onClick={() => updateField('formality', 'unofficial')}
                >
                  Unofficial
                </button>
              </div>
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">Event Type</span>
            <div className="choice-grid">
              {EVENT_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectType(t)}
                  className={`choice-card ${brief.eventType === t.id ? 'selected' : ''}`}
                  style={{ padding: '10px 12px' }}
                >
                  <strong style={{ fontSize: 13.5 }}>{t.label}</strong>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{t.tagline}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid-3">
            <div className="field-group">
              <label className="field-label" htmlFor="event-date">
                <span><Calendar size={13} style={{ verticalAlign: 'middle' }} /> Date</span>
              </label>
              <input
                id="event-date"
                className="input"
                type="date"
                value={brief.date}
                onChange={(e) => updateField('date', e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="event-start">
                <span><Clock size={13} style={{ verticalAlign: 'middle' }} /> Start</span>
              </label>
              <input
                id="event-start"
                className="input"
                type="time"
                value={brief.startTime}
                onChange={(e) => updateField('startTime', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="event-end">
                <span><Clock size={13} style={{ verticalAlign: 'middle' }} /> End</span>
              </label>
              <input
                id="event-end"
                className="input"
                type="time"
                value={brief.endTime}
                onChange={(e) => updateField('endTime', e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="event-venue">
                <span><MapPin size={13} style={{ verticalAlign: 'middle' }} /> Venue</span>
              </label>
              <input
                id="event-venue"
                className="input"
                type="text"
                value={brief.venue}
                onChange={(e) => updateField('venue', e.target.value)}
                placeholder="e.g., Main Auditorium"
              />
            </div>

            <div className="field-group">
              <span className="field-label">Setting</span>
              <div className="segmented">
                {['indoor', 'outdoor', 'hybrid'].map((env) => (
                  <button
                    key={env}
                    type="button"
                    className={`segmented-btn ${brief.indoorOutdoor === env ? 'active' : ''}`}
                    onClick={() => updateField('indoorOutdoor', env)}
                  >
                    {env.charAt(0).toUpperCase() + env.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid-3">
            <div className="field-group">
              <label className="field-label" htmlFor="event-budget">
                <span><Wallet size={13} style={{ verticalAlign: 'middle' }} /> Budget (₹ INR)</span>
              </label>
              <input
                id="event-budget"
                className="input mono"
                type="number"
                min="500"
                step="500"
                value={brief.budget}
                onChange={(e) => updateField('budget', e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="event-guests">
                <span><Users size={13} style={{ verticalAlign: 'middle' }} /> Guests</span>
              </label>
              <input
                id="event-guests"
                className="input mono"
                type="number"
                min="2"
                value={brief.guests}
                onChange={(e) => updateField('guests', e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="event-priority">Priority</label>
              <select
                id="event-priority"
                className="select"
                value={brief.priorityFocus}
                onChange={(e) => updateField('priorityFocus', e.target.value)}
              >
                {PRIORITY_MODES.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="event-notes">Quick Notes (Optional)</label>
            <input
              id="event-notes"
              className="input"
              type="text"
              value={brief.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="VIPs, sound, food prefs..."
            />
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                background: 'var(--burgundy-soft)',
                color: 'var(--burgundy-dark)',
                fontSize: 13,
                fontWeight: 600
              }}
            >
              {errorMsg}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-lg">
              <span>Launch Agent Trio</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Minimal Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card-cream">
            <h3 className="serif" style={{ margin: '0 0 12px', fontSize: 19 }}>
              ₹ Spend Preview
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  background: 'var(--bg-card)',
                  borderRadius: 10,
                  border: '1px solid var(--border-soft)'
                }}
              >
                <span style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>Per Guest</span>
                <strong className="mono">{formatMoney(perGuest)}</strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  background: 'var(--bg-card)',
                  borderRadius: 10,
                  border: '1px solid var(--border-soft)'
                }}
              >
                <span style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>Min – Max Spend</span>
                <strong className="mono" style={{ color: 'var(--emerald-dark)' }}>
                  {formatMoney(previewMin)} – {formatMoney(previewMax)}
                </strong>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
                Team ({team.length})
              </h3>
              <span className="badge badge-stone">Planners</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 12 }}>
              {team.map((member) => (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 10px',
                    borderRadius: 10,
                    background: 'var(--bg-inset)'
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: member.color,
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 11,
                      fontWeight: 700
                    }}
                  >
                    {member.avatar}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{member.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginLeft: 'auto' }}>{member.role}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="input"
                style={{ padding: '7px 9px', fontSize: 13 }}
                placeholder="Name"
                value={newTeammateName}
                onChange={(e) => setNewTeammateName(e.target.value)}
              />
              <input
                className="input"
                style={{ padding: '7px 9px', fontSize: 13 }}
                placeholder="Role"
                value={newTeammateRole}
                onChange={(e) => setNewTeammateRole(e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddMate} title="Add teammate">
                <Plus size={15} />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
