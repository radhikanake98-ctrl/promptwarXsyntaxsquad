import React, { useState } from 'react';
import { CheckSquare, Flame, Plus, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import PlanGuard from '../components/PlanGuard';
import FlowFooter from '../components/FlowFooter';

function ChecklistInner() {
  const { plan, team, toggleChecklistItem, assignChecklistOwner, addChecklistItem, sendBackForRework } = useEvent();

  const [phaseFilter, setPhaseFilter] = useState('all');
  const [riskOnly, setRiskOnly] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPhase, setNewPhase] = useState('pre');
  const [newTiming, setNewTiming] = useState('2d before');
  const [newRisk, setNewRisk] = useState('high');
  const [newOwner, setNewOwner] = useState(team[0]?.id || '');
  const [notice, setNotice] = useState('');

  const completed = plan.checklist.filter((c) => c.done).length;
  const total = plan.checklist.length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const highRiskPending = plan.checklist.filter((c) => c.forgottenRisk === 'high' && !c.done).length;

  const filtered = plan.checklist.filter((item) => {
    if (phaseFilter !== 'all' && item.phase !== phaseFilter) return false;
    if (riskOnly && item.forgottenRisk !== 'high') return false;
    return true;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addChecklistItem({
      title: newTitle.trim(),
      phase: newPhase,
      timing: newTiming.trim() || 'Pre-Event',
      forgottenRisk: newRisk,
      ownerId: newOwner
    });
    setNewTitle('');
  };

  const handleFlag = (item) => {
    sendBackForRework('Checklist', item.title, `Due "${item.timing}"`);
    setNotice(`"${item.title}" flagged.`);
    setTimeout(() => setNotice(''), 2500);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <CheckSquare size={13} /> Step 5 · Checklist
          </div>
          <h1 className="page-title">Tasks & Forgotten-Item Radar</h1>
          <p className="page-lead">Small essentials tracked early so nothing shows up late.</p>
        </div>

        <div className="card" style={{ padding: '10px 16px', minWidth: 210 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700 }}>
            <span>Done</span>
            <span className="mono">{completed} / {total} ({pct}%)</span>
          </div>
          <div className="meter-track" style={{ marginTop: 6 }}>
            <div className="meter-fill" style={{ width: `${pct}%`, background: 'var(--emerald)' }} />
          </div>
        </div>
      </div>

      {/* High-Risk Banner */}
      <div
        style={{
          marginBottom: 16,
          padding: '10px 14px',
          borderRadius: 10,
          background: highRiskPending > 0 ? 'var(--ochre-soft)' : 'var(--emerald-soft)',
          border: `1px solid ${highRiskPending > 0 ? 'var(--ochre)' : 'var(--emerald)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
          <Flame size={17} color={highRiskPending > 0 ? 'var(--ochre-dark)' : 'var(--emerald)'} />
          <span>{highRiskPending} high-risk small items pending</span>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${riskOnly ? 'btn-burgundy' : 'btn-secondary'}`}
          onClick={() => setRiskOnly((r) => !r)}
        >
          {riskOnly ? 'High-Risk Only' : 'Filter High-Risk'}
        </button>
      </div>

      {notice && (
        <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 8, background: 'var(--terracotta-soft)', fontSize: 13, fontWeight: 600 }}>
          {notice}
        </div>
      )}

      {/* Quick Add */}
      <form onSubmit={handleAdd} className="card-cream" style={{ marginBottom: 16, padding: 14 }}>
        <div className="checklist-add-grid">
          <input className="input" placeholder="Add small task or item..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
          <select className="select" value={newPhase} onChange={(e) => setNewPhase(e.target.value)}>
            <option value="pre">Pre</option>
            <option value="during">Day</option>
            <option value="post">Post</option>
          </select>
          <input className="input" placeholder="When" value={newTiming} onChange={(e) => setNewTiming(e.target.value)} />
          <select className="select" value={newRisk} onChange={(e) => setNewRisk(e.target.value)}>
            <option value="high">High Risk</option>
            <option value="medium">Medium</option>
            <option value="low">Normal</option>
          </select>
          <select className="select" value={newOwner} onChange={(e) => setNewOwner(e.target.value)}>
            {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> Add
          </button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div style={{ marginBottom: 12 }}>
        <div className="segmented">
          {[
            { id: 'all', label: `All (${plan.checklist.length})` },
            { id: 'pre', label: `Pre (${plan.checklist.filter((c) => c.phase === 'pre').length})` },
            { id: 'during', label: `Day (${plan.checklist.filter((c) => c.phase === 'during').length})` },
            { id: 'post', label: `Post (${plan.checklist.filter((c) => c.phase === 'post').length})` }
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

      {/* Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            className="card"
            style={{
              padding: '11px 14px',
              opacity: item.done ? 0.72 : 1,
              borderLeft: `4px solid ${
                item.done ? 'var(--emerald)' : item.forgottenRisk === 'high' ? 'var(--burgundy)' : 'var(--ochre)'
              }`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 240 }}>
                <button
                  type="button"
                  onClick={() => toggleChecklistItem(item.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  {item.done ? <CheckCircle2 size={20} color="var(--emerald)" /> : <Circle size={20} color="var(--ink-muted)" />}
                </button>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 600, textDecoration: item.done ? 'line-through' : 'none' }}>
                    {item.title}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    <span className="badge badge-stone">{item.timing}</span>
                    <span className="badge badge-terracotta">{item.category}</span>
                    {item.forgottenRisk === 'high' && <span className="badge badge-burgundy">High Risk</span>}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <select
                  className="select"
                  style={{ padding: '5px 8px', fontSize: 12.5, width: 120 }}
                  value={item.ownerId}
                  onChange={(e) => assignChecklistOwner(item.id, e.target.value)}
                >
                  {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFlag(item)} title="Flag">
                  <RotateCcw size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <FlowFooter
        prevPath="/budget"
        prevLabel="Budget"
        nextPath="/team"
        nextLabel="Forward to Team Hub"
        nextSubtitle="Join, overlook & balance work"
      />
    </div>
  );
}

export default function ChecklistPage() {
  return (
    <PlanGuard>
      <ChecklistInner />
    </PlanGuard>
  );
}
