import React from 'react';
import {
  BrainCircuit,
  Hammer,
  Flame,
  RotateCcw,
  CheckCircle2,
  ArrowUpRight,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { formatMoney } from '../engine/agentTrioEngine';
import PlanGuard from '../components/PlanGuard';
import FlowFooter from '../components/FlowFooter';

function WarRoomInner() {
  const {
    plan,
    clashes,
    liveAudit,
    readinessScore,
    runExtraAdvocatePass,
    forwardToPage
  } = useEvent();

  const getAgentMeta = (agent) => {
    if (agent === 'mastermind') return { icon: BrainCircuit, cls: 'badge-emerald' };
    if (agent === 'workhorse') return { icon: Hammer, cls: 'badge-ochre' };
    return { icon: Flame, cls: 'badge-burgundy' };
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">Step 2 · Agent Trio Pipeline</div>
          <h1 className="page-title">Agent Trio War Room</h1>
          <p className="page-lead">
            {plan.brief.title} · {plan.brief.guests} guests · {formatMoney(plan.budgetPlan.totalBudget)}
          </p>
        </div>

        <button type="button" className="btn btn-burgundy" onClick={runExtraAdvocatePass}>
          <RefreshCw size={15} /> Re-Run Audit
        </button>
      </div>

      {/* 4 Clean KPIs */}
      <div className="grid-4" style={{ marginBottom: 22 }}>
        <div className="card">
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>READINESS</div>
          <div className="serif" style={{ fontSize: 30, fontWeight: 700, color: 'var(--emerald)', margin: '4px 0' }}>
            {readinessScore}%
          </div>
          <div className="meter-track">
            <div className="meter-fill" style={{ width: `${readinessScore}%`, background: 'var(--emerald)' }} />
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>MIN – MAX SPEND</div>
          <div className="mono" style={{ fontSize: 16, fontWeight: 700, margin: '8px 0 2px' }}>
            {formatMoney(plan.budgetPlan.suggestedMinSpend)} – {formatMoney(plan.budgetPlan.suggestedMaxSpend)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            Cap: {formatMoney(plan.budgetPlan.totalBudget)}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>TIME CLASHES</div>
          <div
            className="serif"
            style={{
              fontSize: 30,
              fontWeight: 700,
              margin: '4px 0',
              color: clashes.length > 0 ? 'var(--burgundy)' : 'var(--emerald)'
            }}
          >
            {clashes.length}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>SENT BACK & FIXED</div>
          <div className="serif" style={{ fontSize: 30, fontWeight: 700, color: 'var(--terracotta)', margin: '4px 0' }}>
            {plan.reworkCount}
          </div>
        </div>
      </div>

      <div className="grid-sidebar">
        {/* Agent Handoff Ledger */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="serif" style={{ margin: 0, fontSize: 21 }}>Agent Workflow</h2>
            <span className="badge badge-stone">Round #{plan.auditRound}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {plan.agentLogs.map((log) => {
              const meta = getAgentMeta(log.agent);
              const Icon = meta.icon;
              const isSentBack = log.status === 'sent_back';
              const isVerified = log.status === 'verified';
              const isReworked = log.status === 'reworked';

              return (
                <div
                  key={log.id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    border: `1.5px solid ${isSentBack ? 'var(--burgundy)' : 'var(--border-soft)'}`,
                    background: isSentBack ? 'rgba(249, 230, 236, 0.5)' : 'var(--bg-card)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className={`badge ${meta.cls}`}>
                      <Icon size={12} /> {log.agentName}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {isSentBack && (
                        <span className="stamp" style={{ color: 'var(--burgundy)' }}>
                          <RotateCcw size={10} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                          Sent Back
                        </span>
                      )}
                      {isReworked && <span className="stamp" style={{ color: 'var(--ochre-dark)' }}>Fixed</span>}
                      {isVerified && (
                        <span className="stamp" style={{ color: 'var(--emerald)' }}>
                          <CheckCircle2 size={10} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 3 }}>{log.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>{log.detail}</div>

                  {log.targetPage && log.targetPage !== '/war-room' && (
                    <div style={{ marginTop: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => forwardToPage(log.targetPage, { title: `Opening ${log.agentName} Output` })}
                      >
                        Open <ArrowUpRight size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Radar + Quick Forward */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card-cream">
            <div className="eyebrow" style={{ color: liveAudit?.passed ? 'var(--emerald)' : 'var(--burgundy)' }}>
              <AlertTriangle size={13} /> Risk Radar · {liveAudit?.checkedAt}
            </div>
            {liveAudit?.findings.length === 0 ? (
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--emerald-dark)' }}>
                All clear. No blocking risks.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {liveAudit?.findings.map((f, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--bg-card)',
                      borderLeft: `3px solid ${f.severity === 'high' ? 'var(--burgundy)' : 'var(--ochre)'}`,
                      fontSize: 13
                    }}
                  >
                    <strong>{f.area}:</strong> {f.message}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="serif" style={{ margin: '0 0 10px', fontSize: 18 }}>Workspaces</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { path: '/schedule', label: 'Schedule & Clash Guard' },
                { path: '/budget', label: 'Budget & Min/Max (₹)' },
                { path: '/checklist', label: 'Checklist & Small Items' },
                { path: '/team', label: 'Team Hub & Workload' }
              ].map((ws) => (
                <button
                  key={ws.path}
                  type="button"
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between', width: '100%' }}
                  onClick={() => forwardToPage(ws.path, { title: `Opening ${ws.label}` })}
                >
                  <span>{ws.label}</span>
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <FlowFooter
        prevPath="/"
        prevLabel="Intake"
        nextPath="/schedule"
        nextLabel="Forward to Schedule"
        nextSubtitle="Pre, Event Day & Post Timeline"
      />
    </div>
  );
}

export default function WarRoomPage() {
  return (
    <PlanGuard>
      <WarRoomInner />
    </PlanGuard>
  );
}
