import React, { useState } from 'react';
import {
  CalendarClock,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Wrench,
  RotateCcw,
  Trash2,
  MapPin
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import PlanGuard from '../components/PlanGuard';
import FlowFooter from '../components/FlowFooter';

function ScheduleInner() {
  const {
    plan,
    team,
    clashes,
    updateScheduleItem,
    addScheduleItem,
    deleteScheduleItem,
    resolveClash,
    sendBackForRework
  } = useEvent();

  const [phaseFilter, setPhaseFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [sentNotice, setSentNotice] = useState('');
  const [draft, setDraft] = useState({
    phase: 'during',
    dayLabel: 'Event Day',
    startTime: '14:00',
    endTime: '15:00',
    title: '',
    location: plan.brief.venue || 'Main Venue',
    ownerId: team[0]?.id || '',
    notes: ''
  });

  const filtered = plan.schedule.filter((item) => phaseFilter === 'all' || item.phase === phaseFilter);
  const clashItemIds = new Set(clashes.flatMap((c) => [c.itemAId, c.itemBId]));

  const handleAdd = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    addScheduleItem(draft);
    setDraft({ ...draft, title: '', notes: '' });
    setShowAdd(false);
  };

  const handleSendBack = (item) => {
    sendBackForRework('Schedule', item.title, `${item.startTime}–${item.endTime} flagged.`);
    setSentNotice(`"${item.title}" sent back to Devil’s Advocate.`);
    setTimeout(() => setSentNotice(''), 2800);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <CalendarClock size={13} /> Step 3 · Schedule
          </div>
          <h1 className="page-title">Schedule & Clash Guard</h1>
          <p className="page-lead">Pre, Event Day & Post blocks with live overlap checks.</p>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => setShowAdd((s) => !s)}>
          <Plus size={15} /> Add Slot
        </button>
      </div>

      {/* Clash Banner */}
      {clashes.length > 0 ? (
        <div className="card" style={{ marginBottom: 18, border: '2px solid var(--burgundy)', background: 'var(--burgundy-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <AlertTriangle size={18} color="var(--burgundy)" />
            <strong style={{ color: 'var(--burgundy-dark)' }}>{clashes.length} Clash(es) Found</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {clashes.map((c) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: '#fffdf8'
                }}
              >
                <span style={{ fontSize: 13.5 }}>
                  <span className="badge badge-burgundy" style={{ marginRight: 6 }}>{c.type}</span>
                  {c.message}
                </span>
                <button type="button" className="btn btn-emerald btn-sm" onClick={() => resolveClash(c)}>
                  <Wrench size={13} /> Fix (+15m)
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          style={{
            marginBottom: 18,
            padding: '10px 14px',
            borderRadius: 10,
            background: 'var(--emerald-soft)',
            border: '1px solid var(--emerald)',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <CheckCircle2 size={16} color="var(--emerald)" />
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--emerald-dark)' }}>
            0 Clashes · All times & owners clear
          </span>
        </div>
      )}

      {sentNotice && (
        <div
          style={{
            marginBottom: 14,
            padding: '8px 12px',
            borderRadius: 8,
            background: 'var(--ochre-soft)',
            color: 'var(--ochre-dark)',
            fontSize: 13,
            fontWeight: 600
          }}
        >
          {sentNotice}
        </div>
      )}

      {/* Add Form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="card-cream" style={{ marginBottom: 18 }}>
          <div className="grid-4" style={{ marginBottom: 10 }}>
            <select
              className="select"
              value={draft.phase}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  phase: e.target.value,
                  dayLabel: e.target.value === 'pre' ? 'T - 1 Day' : e.target.value === 'post' ? 'T + 1 Day' : 'Event Day'
                })
              }
            >
              <option value="pre">Pre-Event</option>
              <option value="during">Event Day</option>
              <option value="post">Post-Event</option>
            </select>
            <input type="time" className="input" value={draft.startTime} onChange={(e) => setDraft({ ...draft, startTime: e.target.value })} />
            <input type="time" className="input" value={draft.endTime} onChange={(e) => setDraft({ ...draft, endTime: e.target.value })} />
            <select className="select" value={draft.ownerId} onChange={(e) => setDraft({ ...draft, ownerId: e.target.value })}>
              {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="grid-3" style={{ marginBottom: 10 }}>
            <input className="input" placeholder="Activity title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required />
            <input className="input" placeholder="Location" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
            <input className="input" placeholder="Short note" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm">Add</button>
          </div>
        </form>
      )}

      {/* Filter */}
      <div style={{ marginBottom: 14 }}>
        <div className="segmented">
          {[
            { id: 'all', label: `All (${plan.schedule.length})` },
            { id: 'pre', label: `Pre (${plan.schedule.filter((s) => s.phase === 'pre').length})` },
            { id: 'during', label: `Day (${plan.schedule.filter((s) => s.phase === 'during').length})` },
            { id: 'post', label: `Post (${plan.schedule.filter((s) => s.phase === 'post').length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`segmented-btn ${phaseFilter === tab.id ? 'active' : ''}`}
              onClick={() => setPhaseFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Slots */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map((item) => {
          const isClashing = clashItemIds.has(item.id);
          const phaseBadgeCls =
            item.phase === 'pre' ? 'badge-ochre' : item.phase === 'during' ? 'badge-terracotta' : 'badge-emerald';

          return (
            <div
              key={item.id}
              className="card"
              style={{
                padding: '13px 16px',
                borderColor: isClashing ? 'var(--burgundy)' : 'var(--border-soft)',
                background: isClashing ? 'rgba(249,230,236,0.35)' : 'var(--bg-card)'
              }}
            >
              <div className="schedule-row-grid">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                    <span className={`badge ${phaseBadgeCls}`}>{item.dayLabel}</span>
                    {isClashing && <span className="badge badge-burgundy">CLASH</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <input
                      type="time"
                      className="input mono"
                      style={{ padding: '4px 6px', fontSize: 12, width: 96 }}
                      value={item.startTime}
                      onChange={(e) => updateScheduleItem(item.id, { startTime: e.target.value })}
                    />
                    <span>–</span>
                    <input
                      type="time"
                      className="input mono"
                      style={{ padding: '4px 6px', fontSize: 12, width: 96 }}
                      value={item.endTime}
                      onChange={(e) => updateScheduleItem(item.id, { endTime: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{item.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                    <MapPin size={12} style={{ verticalAlign: 'middle' }} /> {item.location}
                    {item.notes ? ` · ${item.notes}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <select
                    className="select"
                    style={{ padding: '6px 8px', fontSize: 12.5 }}
                    value={item.ownerId}
                    onChange={(e) => {
                      const m = team.find((t) => t.id === e.target.value);
                      updateScheduleItem(item.id, { ownerId: e.target.value, ownerName: m?.name || 'Team' });
                    }}
                  >
                    {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <select
                    className="select"
                    style={{ padding: '6px 8px', fontSize: 12.5 }}
                    value={item.status}
                    onChange={(e) => updateScheduleItem(item.id, { status: e.target.value })}
                  >
                    <option value="planned">Planned</option>
                    <option value="in_progress">Doing</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 5 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSendBack(item)} title="Flag">
                    <RotateCcw size={13} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => deleteScheduleItem(item.id)} title="Delete">
                    <Trash2 size={14} color="var(--burgundy)" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <FlowFooter
        prevPath="/war-room"
        prevLabel="War Room"
        nextPath="/budget"
        nextLabel="Forward to Budget (₹)"
        nextSubtitle="Split & Min–Max Spend"
      />
    </div>
  );
}

export default function SchedulePage() {
  return (
    <PlanGuard>
      <ScheduleInner />
    </PlanGuard>
  );
}
