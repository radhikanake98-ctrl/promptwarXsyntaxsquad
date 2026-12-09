import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Bot,
  CalendarClock,
  Wallet,
  CheckSquare,
  Users,
  FileCheck2,
  RotateCcw
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import ForwardingModal from './ForwardingModal';

export default function Layout({ children }) {
  const { plan, clashes, team, readinessScore, activeMemberId, resetAll } = useEvent();
  const location = useLocation();
  const navigate = useNavigate();

  const pendingChecklist = plan ? plan.checklist.filter((c) => !c.done).length : 0;
  const activeMember = team.find((m) => m.id === activeMemberId) || team[0];

  const navItems = [
    { path: '/', label: '1. Intake', icon: Compass, requiresPlan: false },
    { path: '/war-room', label: '2. Trio', icon: Bot, requiresPlan: true },
    {
      path: '/schedule',
      label: '3. Schedule',
      icon: CalendarClock,
      requiresPlan: true,
      badge: clashes.length > 0 ? `${clashes.length}` : undefined,
      alert: clashes.length > 0
    },
    { path: '/budget', label: '4. Budget (₹)', icon: Wallet, requiresPlan: true },
    {
      path: '/checklist',
      label: '5. Tasks',
      icon: CheckSquare,
      requiresPlan: true,
      badge: plan ? `${pendingChecklist}` : undefined
    },
    { path: '/team', label: '6. Team', icon: Users, requiresPlan: true, badge: `${team.length}` },
    {
      path: '/brief',
      label: '7. Brief',
      icon: FileCheck2,
      requiresPlan: true,
      badge: plan ? `${readinessScore}%` : undefined
    }
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-mark" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <div className="brand-crest">III</div>
            <div>
              <div className="brand-title">THE AGENT TRIO</div>
              <div className="brand-subtitle">AI Event Planner</div>
            </div>
          </div>

          <nav className="pipeline-nav" aria-label="Pipeline">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              const disabled = item.requiresPlan && !plan;
              return (
                <button
                  key={item.path}
                  type="button"
                  disabled={disabled}
                  onClick={() => !disabled && navigate(item.path)}
                  className={`nav-pill ${isActive ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`nav-badge ${item.alert ? 'alert' : ''}`}>{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="topbar-meta">
            {plan && (
              <div className="active-event-chip">
                <span className="dot-live" />
                <span>{plan.brief.title}</span>
                <span style={{ color: 'var(--terracotta-dark)' }}>· {activeMember?.name}</span>
              </div>
            )}
            {plan && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll} title="Reset">
                <RotateCcw size={14} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="page-container">{children}</main>
      <ForwardingModal />
    </div>
  );
}
