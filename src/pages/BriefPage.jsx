import React from 'react';
import {
  FileCheck2,
  Printer,
  Download,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  MapPin,
  Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEvent } from '../context/EventContext';
import { EVENT_TYPES, formatMoney } from '../engine/agentTrioEngine';
import PlanGuard from '../components/PlanGuard';

function BriefInner() {
  const { plan, team, clashes, liveAudit, readinessScore } = useEvent();
  const navigate = useNavigate();

  const typeMeta = EVENT_TYPES.find((t) => t.id === plan.brief.eventType) || EVENT_TYPES[0];
  const totalAllocated = plan.budgetPlan.categories.reduce((s, c) => s + Number(c.allocated || 0), 0);
  const totalSpent = plan.budgetPlan.categories.reduce((s, c) => s + Number(c.spent || 0), 0);
  const doneChecklist = plan.checklist.filter((c) => c.done).length;

  const handleExportJson = () => {
    const payload = { exportedAt: new Date().toISOString(), readinessScore, team, ...plan };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.brief.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-plan.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <FileCheck2 size={13} /> Step 7 · Final Brief
          </div>
          <h1 className="page-title">{plan.brief.title}</h1>
          <p className="page-lead">
            {typeMeta.label} ({plan.brief.formality}) · {plan.brief.guests} guests
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/team')}>
            <ArrowLeft size={15} /> Team Hub
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportJson}>
            <Download size={15} /> JSON
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> Print / PDF
          </button>
        </div>
      </div>

      {/* Sign-off Banner */}
      <div
        className="card"
        style={{
          marginBottom: 20,
          border: `2px solid ${liveAudit?.passed ? 'var(--emerald)' : 'var(--ochre)'}`,
          background: liveAudit?.passed ? 'var(--emerald-soft)' : 'var(--ochre-soft)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {liveAudit?.passed ? <ShieldCheck size={28} color="var(--emerald)" /> : <AlertTriangle size={28} color="var(--ochre-dark)" />}
            <div>
              <div className="eyebrow" style={{ marginBottom: 2 }}>Readiness {readinessScore}%</div>
              <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
                {liveAudit?.passed ? 'Cleared by Devil’s Advocate' : 'Review Advisories Before Doors'}
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-stone"><Calendar size={12} /> {plan.brief.date} · {plan.brief.startTime}–{plan.brief.endTime}</span>
            <span className="badge badge-stone"><MapPin size={12} /> {plan.brief.venue}</span>
            <span className="badge badge-stone"><Users size={12} /> {plan.brief.guests} Guests</span>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 19 }}>Budget Summary (₹)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Budget</span>
              <strong className="mono">{formatMoney(plan.budgetPlan.totalBudget)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Min – Max Spend</span>
              <strong className="mono" style={{ color: 'var(--emerald-dark)' }}>
                {formatMoney(plan.budgetPlan.suggestedMinSpend)} – {formatMoney(plan.budgetPlan.suggestedMaxSpend)}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Allocated / Spent</span>
              <strong className="mono">{formatMoney(totalAllocated)} / {formatMoney(totalSpent)}</strong>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 19 }}>Readiness Check</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Time Clashes</span>
              <strong>{clashes.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Checklist Done</span>
              <strong>{doneChecklist} / {plan.checklist.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Planners</span>
              <strong>{team.length} active</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Table */}
      <div className="card">
        <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 19 }}>Run of Show</h3>
        <div className="table-wrap">
          <table className="classic-table">
            <thead>
              <tr>
                <th>Phase</th>
                <th>Time</th>
                <th>Activity</th>
                <th>Location</th>
                <th>Owner</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {plan.schedule.map((s) => (
                <tr key={s.id}>
                  <td><span className="badge badge-stone">{s.dayLabel}</span></td>
                  <td className="mono" style={{ fontSize: 12 }}>{s.startTime}–{s.endTime}</td>
                  <td style={{ fontWeight: 600 }}>{s.title}</td>
                  <td>{s.location}</td>
                  <td>{s.ownerName}</td>
                  <td style={{ textTransform: 'capitalize' }}>{s.status.replace('_', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function BriefPage() {
  return (
    <PlanGuard>
      <BriefInner />
    </PlanGuard>
  );
}
