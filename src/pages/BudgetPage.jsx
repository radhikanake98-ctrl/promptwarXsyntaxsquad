import React, { useState } from 'react';
import { Wallet, AlertTriangle, ShieldCheck, RotateCcw } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { formatMoney } from '../engine/agentTrioEngine';
import PlanGuard from '../components/PlanGuard';
import FlowFooter from '../components/FlowFooter';

function BudgetInner() {
  const { plan, updateCategoryBudget, sendBackForRework } = useEvent();
  const [notice, setNotice] = useState('');
  const { budgetPlan, brief } = plan;

  const totalAllocated = budgetPlan.categories.reduce((sum, c) => sum + Number(c.allocated || 0), 0);
  const totalSpent = budgetPlan.categories.reduce((sum, c) => sum + Number(c.spent || 0), 0);
  const remainingFromMax = budgetPlan.suggestedMaxSpend - totalSpent;
  const isOverTotal = totalAllocated > budgetPlan.totalBudget;
  const isOverMaxSpend = totalSpent > budgetPlan.suggestedMaxSpend;

  const handleFlagCategory = (cat) => {
    sendBackForRework(
      'Budget',
      cat.name,
      `Allocated ${formatMoney(cat.allocated)} vs ${formatMoney(cat.recommendedMin)}–${formatMoney(cat.recommendedMax)}.`
    );
    setNotice(`"${cat.name}" flagged.`);
    setTimeout(() => setNotice(''), 2800);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <Wallet size={13} /> Step 4 · Budget (₹ INR)
          </div>
          <h1 className="page-title">Budget Split & Min–Max Spend</h1>
          <p className="page-lead">
            {brief.guests} guests · Safe range:{' '}
            <strong>
              {formatMoney(budgetPlan.suggestedMinSpend)} – {formatMoney(budgetPlan.suggestedMaxSpend)}
            </strong>
          </p>
        </div>
      </div>

      {/* Top 4 KPIs */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="card">
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)' }}>TOTAL BUDGET</div>
          <div className="serif mono" style={{ fontSize: 24, fontWeight: 700, margin: '6px 0 2px' }}>
            {formatMoney(budgetPlan.totalBudget)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {formatMoney(budgetPlan.perGuestBudget)} / guest
          </div>
        </div>

        <div className="card" style={{ borderTop: '4px solid var(--emerald)' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--emerald-dark)' }}>MIN SPEND</div>
          <div className="serif mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--emerald)', margin: '6px 0 2px' }}>
            {formatMoney(budgetPlan.suggestedMinSpend)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Safe floor</div>
        </div>

        <div className="card" style={{ borderTop: '4px solid var(--ochre)' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ochre-dark)' }}>MAX SPEND</div>
          <div className="serif mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--ochre-dark)', margin: '6px 0 2px' }}>
            {formatMoney(budgetPlan.suggestedMaxSpend)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Safe ceiling</div>
        </div>

        <div
          className="card"
          style={{ borderTop: `4px solid ${isOverTotal || isOverMaxSpend ? 'var(--burgundy)' : 'var(--terracotta)'}` }}
        >
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)' }}>ALLOCATED / SPENT</div>
          <div
            className="mono"
            style={{
              fontSize: 19,
              fontWeight: 700,
              margin: '6px 0 2px',
              color: isOverTotal || isOverMaxSpend ? 'var(--burgundy)' : 'var(--ink-primary)'
            }}
          >
            {formatMoney(totalAllocated)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            Spent: <strong>{formatMoney(totalSpent)}</strong>
          </div>
        </div>
      </div>

      {/* Status */}
      {isOverTotal || isOverMaxSpend || budgetPlan.isTightBudget ? (
        <div
          style={{
            marginBottom: 18,
            padding: '11px 14px',
            borderRadius: 10,
            background: isOverTotal || isOverMaxSpend ? 'var(--burgundy-soft)' : 'var(--ochre-soft)',
            border: `1px solid ${isOverTotal || isOverMaxSpend ? 'var(--burgundy)' : 'var(--ochre)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13.5,
            fontWeight: 600
          }}
        >
          <AlertTriangle size={18} color={isOverTotal || isOverMaxSpend ? 'var(--burgundy)' : 'var(--ochre-dark)'} />
          <span>
            {isOverTotal
              ? `Over budget by ${formatMoney(totalAllocated - budgetPlan.totalBudget)}.`
              : isOverMaxSpend
              ? `Spent exceeded Max Spend (${formatMoney(budgetPlan.suggestedMaxSpend)}).`
              : `Tight budget for ${brief.guests} guests (ideal floor ~${formatMoney(budgetPlan.viableFloor)}).`}
          </span>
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
            gap: 8,
            fontSize: 13.5,
            fontWeight: 600,
            color: 'var(--emerald-dark)'
          }}
        >
          <ShieldCheck size={17} color="var(--emerald)" />
          <span>
            Within guardrails · Headroom: <span className="mono">{formatMoney(remainingFromMax)}</span>
          </span>
        </div>
      )}

      {notice && (
        <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 8, background: 'var(--ochre-soft)', fontSize: 13, fontWeight: 600 }}>
          {notice}
        </div>
      )}

      {/* Table */}
      <div className="card">
        <div className="table-wrap">
          <table className="classic-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Min – Max (₹)</th>
                <th>Planned (₹)</th>
                <th>Spent (₹)</th>
                <th>Status</th>
                <th>Flag</th>
              </tr>
            </thead>
            <tbody>
              {budgetPlan.categories.map((cat) => {
                const overMax = cat.allocated > cat.recommendedMax || cat.spent > cat.recommendedMax;
                const belowMin = cat.allocated < cat.recommendedMin;
                const pctSpent = Math.min(100, Math.round((cat.spent / Math.max(1, cat.allocated)) * 100));

                return (
                  <tr key={cat.id}>
                    <td style={{ minWidth: 190 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{cat.name}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                        {cat.sampleItems.map((si, idx) => (
                          <span key={idx} className="badge badge-stone" style={{ fontSize: 11 }}>{si}</span>
                        ))}
                      </div>
                    </td>

                    <td className="mono" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                      {formatMoney(cat.recommendedMin)} – {formatMoney(cat.recommendedMax)}
                    </td>

                    <td style={{ minWidth: 125 }}>
                      <input
                        type="number"
                        className="input mono"
                        style={{ padding: '6px 8px', fontSize: 13 }}
                        value={cat.allocated}
                        min={0}
                        step={500}
                        onChange={(e) => updateCategoryBudget(cat.id, 'allocated', e.target.value)}
                      />
                    </td>

                    <td style={{ minWidth: 125 }}>
                      <input
                        type="number"
                        className="input mono"
                        style={{ padding: '6px 8px', fontSize: 13 }}
                        value={cat.spent}
                        min={0}
                        step={500}
                        onChange={(e) => updateCategoryBudget(cat.id, 'spent', e.target.value)}
                      />
                      <div className="meter-track" style={{ height: 5, marginTop: 5 }}>
                        <div
                          className="meter-fill"
                          style={{ width: `${pctSpent}%`, background: overMax ? 'var(--burgundy)' : 'var(--terracotta)' }}
                        />
                      </div>
                    </td>

                    <td>
                      {overMax ? (
                        <span className="badge badge-burgundy">Over Max</span>
                      ) : belowMin ? (
                        <span className="badge badge-ochre">Under Min</span>
                      ) : (
                        <span className="badge badge-emerald">Safe</span>
                      )}
                    </td>

                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFlagCategory(cat)}>
                        <RotateCcw size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <FlowFooter
        prevPath="/schedule"
        prevLabel="Schedule"
        nextPath="/checklist"
        nextLabel="Forward to Checklist"
        nextSubtitle="Small items & lead times"
      />
    </div>
  );
}

export default function BudgetPage() {
  return (
    <PlanGuard>
      <BudgetInner />
    </PlanGuard>
  );
}
