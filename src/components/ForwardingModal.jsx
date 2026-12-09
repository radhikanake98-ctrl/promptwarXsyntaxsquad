import React from 'react';
import { CheckCircle2, Sparkles, ShieldAlert, Cpu } from 'lucide-react';
import { useEvent } from '../context/EventContext';

export default function ForwardingModal() {
  const { forwardingState } = useEvent();
  if (!forwardingState) return null;

  const { title, subtitle, steps, activeStep } = forwardingState;

  return (
    <div className="forwarding-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="forwarding-modal">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
          <div className="spinner-ring" />
          <div>
            <div className="eyebrow" style={{ marginBottom: 2 }}>
              <Sparkles size={13} /> Agent Trio Handoff
            </div>
            <h2 className="serif" style={{ margin: 0, fontSize: 22 }}>
              {title}
            </h2>
          </div>
        </div>

        <p style={{ margin: '0 0 20px', color: 'var(--ink-secondary)', fontSize: 14, lineHeight: 1.5 }}>
          {subtitle}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {steps.map((stepText, idx) => {
            const done = idx < activeStep;
            const current = idx === activeStep;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '11px 14px',
                  borderRadius: 10,
                  background: current ? 'var(--terracotta-soft)' : done ? 'var(--emerald-soft)' : 'var(--bg-inset)',
                  border: `1px solid ${
                    current ? 'var(--terracotta)' : done ? 'var(--emerald)' : 'var(--border-soft)'
                  }`,
                  transition: 'all 0.25s ease'
                }}
              >
                {done ? (
                  <CheckCircle2 size={18} color="var(--emerald)" />
                ) : current ? (
                  <Cpu size={18} color="var(--terracotta)" />
                ) : (
                  <ShieldAlert size={18} color="var(--ink-muted)" />
                )}
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: current || done ? 600 : 500,
                    color: 'var(--ink-primary)'
                  }}
                >
                  {stepText}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
