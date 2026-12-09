import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEvent } from '../context/EventContext';

export default function FlowFooter({
  prevPath,
  prevLabel,
  nextPath,
  nextLabel,
  nextSubtitle
}) {
  const navigate = useNavigate();
  const { forwardToPage } = useEvent();

  const handleNext = () => {
    forwardToPage(nextPath, {
      title: nextLabel,
      subtitle: nextSubtitle || 'Syncing plan...',
      steps: ['Saving edits', 'Checking Agent Trio rules', `Opening ${nextLabel}`],
      durationMs: 700
    });
  };

  return (
    <div className="flow-footer no-print">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {prevPath && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(prevPath)}>
            <ArrowLeft size={14} /> {prevLabel}
          </button>
        )}
        <span style={{ fontSize: 13.5, color: 'rgba(255,253,248,0.85)', fontWeight: 500 }}>
          {nextSubtitle}
        </span>
      </div>

      {nextPath && (
        <button type="button" className="btn btn-primary" onClick={handleNext}>
          <span>{nextLabel}</span>
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
