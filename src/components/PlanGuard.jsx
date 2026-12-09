import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Sparkles } from 'lucide-react';
import { useEvent } from '../context/EventContext';

export default function PlanGuard({ children }) {
  const { plan, ensureDemoPlanLoaded, forwardToPage } = useEvent();
  const navigate = useNavigate();

  if (plan) return children;

  return (
    <div className="card" style={{ maxWidth: 640, margin: '40px auto', textAlign: 'center', padding: 36 }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>
        <Compass size={14} /> No Active Event Brief Yet
      </div>
      <h2 className="serif" style={{ fontSize: 28, margin: '8px 0 12px' }}>
        Start from Event Intake First
      </h2>
      <p style={{ color: 'var(--ink-secondary)', fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
        Give Mastermind, Workhorse, and Devil’s Advocate your event type, date, budget, and guest count — or load a sample College Fest brief instantly.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
          <Compass size={16} /> Go to Event Intake
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            forwardToPage('/war-room', {
              title: 'Loading Sample College Fest Plan',
              subtitle: 'Initializing Mastermind, Workhorse & Devil’s Advocate...',
              onBeforeNavigate: () => ensureDemoPlanLoaded()
            });
          }}
        >
          <Sparkles size={16} /> Load Sample Fest Plan
        </button>
      </div>
    </div>
  );
}
