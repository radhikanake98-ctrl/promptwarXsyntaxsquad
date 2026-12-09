import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Scale,
  Copy,
  Check,
  MessageSquarePlus,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import PlanGuard from '../components/PlanGuard';
import FlowFooter from '../components/FlowFooter';

function TeamInner() {
  const {
    plan,
    team,
    activeMemberId,
    setActiveMemberId,
    inviteCode,
    addTeamMember,
    rebalanceWorkload,
    addHandoffNote
  } = useEvent();

  const [joinName, setJoinName] = useState('');
  const [joinRole, setJoinRole] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [filterMemberId, setFilterMemberId] = useState('all');

  const handleJoin = (e) => {
    e.preventDefault();
    if (!joinName.trim()) return;
    addTeamMember(joinName, joinRole);
    setJoinName('');
    setJoinRole('');
  };

  const handleCopyInvite = () => {
    navigator.clipboard?.writeText(`${plan.brief.title} · Code: ${inviteCode}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addHandoffNote(noteInput);
    setNoteInput('');
  };

  const allWork = [
    ...plan.schedule.map((s) => ({
      id: s.id,
      kind: 'Schedule',
      title: s.title,
      timing: `${s.dayLabel} · ${s.startTime}`,
      ownerId: s.ownerId,
      ownerName: s.ownerName,
      done: s.status === 'done'
    })),
    ...plan.checklist.map((c) => ({
      id: c.id,
      kind: 'Task',
      title: c.title,
      timing: c.timing,
      ownerId: c.ownerId,
      ownerName: c.ownerName,
      done: c.done
    }))
  ];

  const totalWorkCount = allWork.length || 1;
  const memberStats = team.map((m) => {
    const assigned = allWork.filter((w) => w.ownerId === m.id);
    const share = Math.round((assigned.length / totalWorkCount) * 100);
    return { ...m, assignedCount: assigned.length, share, overloaded: share > 40 };
  });

  const anyOverloaded = memberStats.some((m) => m.overloaded);
  const visibleWork = filterMemberId === 'all' ? allWork : allWork.filter((w) => w.ownerId === filterMemberId);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <Users size={13} /> Step 6 · Team Hub
          </div>
          <h1 className="page-title">Team & Workload Balance</h1>
          <p className="page-lead">Join the team, overlook tasks & prevent burnout.</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleCopyInvite}>
            {copied ? <Check size={15} color="var(--emerald)" /> : <Copy size={15} />}
            <span>{copied ? 'Copied!' : inviteCode}</span>
          </button>
          <button type="button" className="btn btn-emerald" onClick={rebalanceWorkload}>
            <Scale size={15} /> Auto-Balance Load
          </button>
        </div>
      </div>

      {/* Balance Status */}
      <div
        style={{
          marginBottom: 18,
          padding: '10px 14px',
          borderRadius: 10,
          background: anyOverloaded ? 'var(--burgundy-soft)' : 'var(--emerald-soft)',
          border: `1px solid ${anyOverloaded ? 'var(--burgundy)' : 'var(--emerald)'}`,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 13.5,
          fontWeight: 600
        }}
      >
        {anyOverloaded ? <AlertTriangle size={17} color="var(--burgundy)" /> : <ShieldCheck size={17} color="var(--emerald)" />}
        <span>{anyOverloaded ? '1+ member overloaded (>40% tasks).' : `Balanced across ${team.length} planners.`}</span>
      </div>

      {/* Team Cards */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        {memberStats.map((m) => {
          const isActiveUser = m.id === activeMemberId;
          return (
            <div
              key={m.id}
              className="card"
              style={{
                padding: 15,
                border: isActiveUser ? '2px solid var(--terracotta)' : '1px solid var(--border-soft)',
                background: isActiveUser ? 'var(--terracotta-soft)' : 'var(--bg-card)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: m.color,
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: 12
                  }}
                >
                  {m.avatar}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{m.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{m.role}</div>
                </div>
                {m.overloaded && <span className="badge badge-burgundy" style={{ marginLeft: 'auto' }}>Heavy</span>}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                <span>Load</span>
                <strong className="mono">{m.assignedCount} ({m.share}%)</strong>
              </div>
              <div className="meter-track" style={{ marginBottom: 10 }}>
                <div
                  className="meter-fill"
                  style={{ width: `${Math.min(100, m.share * 1.6)}%`, background: m.overloaded ? 'var(--burgundy)' : m.color }}
                />
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${isActiveUser ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => setActiveMemberId(m.id)}
                >
                  {isActiveUser ? 'Active' : 'Switch'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setFilterMemberId(filterMemberId === m.id ? 'all' : m.id)}
                >
                  {filterMemberId === m.id ? 'All' : 'Tasks'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid-sidebar">
        {/* Oversight Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>Tasks ({visibleWork.length})</h2>
            <select
              className="select"
              style={{ width: 160, padding: '6px 8px', fontSize: 12.5 }}
              value={filterMemberId}
              onChange={(e) => setFilterMemberId(e.target.value)}
            >
              <option value="all">All Members</option>
              {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>

          <div className="table-wrap">
            <table className="classic-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Task</th>
                  <th>When</th>
                  <th>Owner</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {visibleWork.map((w) => (
                  <tr key={w.id}>
                    <td><span className={`badge ${w.kind === 'Schedule' ? 'badge-terracotta' : 'badge-ochre'}`}>{w.kind}</span></td>
                    <td style={{ fontWeight: 600 }}>{w.title}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{w.timing}</td>
                    <td>{w.ownerName}</td>
                    <td><span className={`badge ${w.done ? 'badge-emerald' : 'badge-stone'}`}>{w.done ? 'Done' : 'Open'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Join + Notes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <form onSubmit={handleJoin} className="card-cream">
            <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 18 }}>Join Team</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input className="input" placeholder="Your name" value={joinName} onChange={(e) => setJoinName(e.target.value)} required />
              <input className="input" placeholder="Role" value={joinRole} onChange={(e) => setJoinRole(e.target.value)} />
              <button type="submit" className="btn btn-primary">
                <UserPlus size={15} /> Join
              </button>
            </div>
          </form>

          <div className="card">
            <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 18 }}>Team Notes</h3>
            <form onSubmit={handleNoteSubmit} style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              <input className="input" placeholder="Quick update..." value={noteInput} onChange={(e) => setNoteInput(e.target.value)} />
              <button type="submit" className="btn btn-secondary btn-sm"><MessageSquarePlus size={15} /></button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
              {plan.handoffNotes.map((n) => (
                <div key={n.id} style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-inset)', fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 2 }}>
                    <strong style={{ color: 'var(--terracotta-dark)' }}>{n.author}</strong>
                    <span style={{ color: 'var(--ink-muted)' }}>{n.time}</span>
                  </div>
                  <div>{n.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <FlowFooter
        prevPath="/checklist"
        prevLabel="Checklist"
        nextPath="/brief"
        nextLabel="Forward to Final Brief"
        nextSubtitle="Print & JSON Export"
      />
    </div>
  );
}

export default function TeamPage() {
  return (
    <PlanGuard>
      <TeamInner />
    </PlanGuard>
  );
}
