import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DEFAULT_TEAM,
  PRESET_BRIEFS,
  runAgentTrioPipeline,
  detectScheduleClashes,
  autoResolveScheduleClash,
  runLiveAdvocateAudit,
  computeReadinessScore
} from '../engine/agentTrioEngine';

const STORAGE_KEY = 'agent_trio_event_planner_inr_v2';

const EventContext = createContext(null);

const initialBrief = {
  ...PRESET_BRIEFS[0].brief
};

export function EventProvider({ children }) {
  const navigate = useNavigate();

  const [savedState, setSavedState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [brief, setBrief] = useState(() => savedState?.brief || initialBrief);
  const [team, setTeam] = useState(() => savedState?.team || DEFAULT_TEAM);
  const [activeMemberId, setActiveMemberId] = useState(() => savedState?.activeMemberId || DEFAULT_TEAM[0].id);
  const [plan, setPlan] = useState(() => savedState?.plan || null);
  const [inviteCode] = useState(() => savedState?.inviteCode || `TRIO-${Math.floor(1000 + Math.random() * 9000)}`);

  // Animated Forwarding / Loading Modal state
  const [forwardingState, setForwardingState] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ brief, team, activeMemberId, plan, inviteCode })
      );
    } catch {
      // ignore storage errors
    }
  }, [brief, team, activeMemberId, plan, inviteCode]);

  const clashes = useMemo(() => (plan ? detectScheduleClashes(plan.schedule) : []), [plan]);
  const liveAudit = useMemo(() => (plan ? runLiveAdvocateAudit(plan, team) : null), [plan, team]);
  const readinessScore = useMemo(() => computeReadinessScore(plan, team), [plan, team]);

  // Smooth multi-page forwarding transition with live stage messages
  const forwardToPage = (targetPath, options = {}) => {
    const {
      title = 'Forwarding Work to Next Workspace',
      subtitle = 'Syncing Mastermind, Workhorse & Devil’s Advocate state...',
      agent = 'mastermind',
      steps = ['Packaging current decisions', 'Checking guardrails & conflicts', 'Opening workspace'],
      durationMs = 850,
      onBeforeNavigate
    } = options;

    setForwardingState({ title, subtitle, agent, steps, activeStep: 0 });

    setTimeout(() => {
      setForwardingState((prev) => (prev ? { ...prev, activeStep: 1 } : null));
    }, Math.round(durationMs * 0.35));

    setTimeout(() => {
      setForwardingState((prev) => (prev ? { ...prev, activeStep: 2 } : null));
      if (onBeforeNavigate) onBeforeNavigate();
    }, Math.round(durationMs * 0.72));

    setTimeout(() => {
      setForwardingState(null);
      navigate(targetPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, durationMs);
  };

  const launchAgentTrio = (customBrief = brief) => {
    setBrief(customBrief);
    forwardToPage('/war-room', {
      title: 'The Agent Trio is Building Your Event',
      subtitle: `Mastermind → Workhorse → Devil’s Advocate rework loop running for "${customBrief.title}"`,
      agent: 'trio',
      steps: [
        'MASTERMIND breaking event into pre/during/post steps & assigning owners',
        'WORKHORSE drafting schedule, min/max budget & forgotten-item checklist',
        "DEVIL'S ADVOCATE auditing risks, sending flaws back & verifying fixes"
      ],
      durationMs: 1450,
      onBeforeNavigate: () => {
        const generated = runAgentTrioPipeline(customBrief, team);
        setPlan(generated);
      }
    });
  };

  const ensureDemoPlanLoaded = () => {
    if (!plan) {
      const generated = runAgentTrioPipeline(brief, team);
      setPlan(generated);
      return generated;
    }
    return plan;
  };

  // Schedule actions
  const updateScheduleItem = (id, patch) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        schedule: prev.schedule.map((item) => (item.id === id ? { ...item, ...patch } : item))
      };
    });
  };

  const addScheduleItem = (newItem) => {
    const owner = team.find((m) => m.id === newItem.ownerId) || team[0];
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        schedule: [
          ...prev.schedule,
          {
            ...newItem,
            id: `sch-custom-${Date.now()}`,
            ownerId: owner.id,
            ownerName: owner.name,
            status: 'planned'
          }
        ]
      };
    });
  };

  const deleteScheduleItem = (id) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return { ...prev, schedule: prev.schedule.filter((item) => item.id !== id) };
    });
  };

  const resolveClash = (clash) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        schedule: autoResolveScheduleClash(prev.schedule, clash)
      };
    });
  };

  // Send item back to Devil's Advocate / Workhorse for rework
  const sendBackForRework = (area, itemTitle, reason) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const newLog = {
        id: `log-rework-${Date.now()}`,
        step: prev.agentLogs.length + 1,
        agent: 'advocate',
        agentName: "DEVIL'S ADVOCATE",
        badge: 'Manual Review Flag',
        status: 'sent_back',
        title: `Sent Back [${area}]: "${itemTitle}"`,
        detail: `${reason} — Workhorse re-queued this item with protective buffer & owner sign-off.`,
        sentBackTo: 'WORKHORSE',
        reworkItems: [`Verified ${itemTitle} against event constraints`]
      };
      return {
        ...prev,
        reworkCount: (prev.reworkCount || 0) + 1,
        agentLogs: [...prev.agentLogs, newLog]
      };
    });
  };

  const runExtraAdvocatePass = () => {
    if (!plan) return;
    const audit = runLiveAdvocateAudit(plan, team);
    setPlan((prev) => {
      if (!prev) return prev;
      const log = {
        id: `log-audit-${Date.now()}`,
        step: prev.agentLogs.length + 1,
        agent: 'advocate',
        agentName: "DEVIL'S ADVOCATE",
        badge: `Stress Test #${(prev.auditRound || 1) + 1}`,
        status: audit.passed ? 'verified' : 'sent_back',
        title: audit.passed
          ? 'Live Stress Test Passed — Plan Holds Under Pressure'
          : `Stress Test Flagged ${audit.findings.length} Risk(s) Requiring Attention`,
        detail:
          audit.findings.length > 0
            ? audit.findings.map((f) => `[${f.area}] ${f.message}`).join(' ')
            : 'No time clashes, no budget limit violations, and balanced team load confirmed.',
        sentBackTo: audit.passed ? undefined : 'MASTERMIND & WORKHORSE',
        reworkItems: audit.findings.map((f) => f.message)
      };
      return {
        ...prev,
        auditRound: (prev.auditRound || 1) + 1,
        agentLogs: [...prev.agentLogs, log]
      };
    });
  };

  // Budget actions
  const updateCategoryBudget = (catId, field, value) => {
    const num = Math.max(0, Number(value) || 0);
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        budgetPlan: {
          ...prev.budgetPlan,
          categories: prev.budgetPlan.categories.map((c) => (c.id === catId ? { ...c, [field]: num } : c))
        }
      };
    });
  };

  // Checklist actions
  const toggleChecklistItem = (id) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: prev.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c))
      };
    });
  };

  const assignChecklistOwner = (id, ownerId) => {
    const owner = team.find((m) => m.id === ownerId);
    if (!owner) return;
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: prev.checklist.map((c) =>
          c.id === id ? { ...c, ownerId: owner.id, ownerName: owner.name } : c
        )
      };
    });
  };

  const addChecklistItem = (item) => {
    const owner = team.find((m) => m.id === item.ownerId) || team[0];
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: [
          {
            id: `chk-custom-${Date.now()}`,
            phase: item.phase || 'pre',
            timing: item.timing || 'Before Doors',
            title: item.title,
            category: item.category || 'Team Added',
            forgottenRisk: item.forgottenRisk || 'medium',
            ownerId: owner.id,
            ownerName: owner.name,
            done: false,
            reworked: false
          },
          ...prev.checklist
        ]
      };
    });
  };

  // Team Hub actions
  const addTeamMember = (name, role) => {
    const cleanName = name.trim();
    if (!cleanName) return null;
    const palette = ['#B8472A', '#265C42', '#C08016', '#8A1C3B', '#6B4E3D', '#3F6A58'];
    const initials = cleanName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    const newMember = {
      id: `tm-${Date.now()}`,
      name: cleanName,
      role: role.trim() || 'Event Planner',
      avatar: initials || 'EP',
      color: palette[team.length % palette.length],
      maxHours: 10
    };
    setTeam((prev) => [...prev, newMember]);
    setActiveMemberId(newMember.id);
    return newMember;
  };

  const rebalanceWorkload = () => {
    if (!plan || team.length === 0) return;
    setPlan((prev) => {
      if (!prev) return prev;
      const nextSchedule = prev.schedule.map((item, idx) => {
        const owner = team[idx % team.length];
        return { ...item, ownerId: owner.id, ownerName: owner.name };
      });
      const nextChecklist = prev.checklist.map((item, idx) => {
        const owner = team[(idx + 1) % team.length];
        return { ...item, ownerId: owner.id, ownerName: owner.name };
      });
      const note = {
        id: `note-${Date.now()}`,
        author: 'Mastermind AI',
        time: 'Just now',
        message: `Workload rebalanced evenly across all ${team.length} planners to prevent burnout.`
      };
      return {
        ...prev,
        schedule: nextSchedule,
        checklist: nextChecklist,
        handoffNotes: [note, ...prev.handoffNotes]
      };
    });
  };

  const addHandoffNote = (message) => {
    if (!message.trim() || !plan) return;
    const activeMember = team.find((m) => m.id === activeMemberId) || team[0];
    setPlan((prev) => ({
      ...prev,
      handoffNotes: [
        {
          id: `note-${Date.now()}`,
          author: `${activeMember.name} (${activeMember.role})`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          message: message.trim()
        },
        ...prev.handoffNotes
      ]
    }));
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPlan(null);
    setBrief(initialBrief);
    setTeam(DEFAULT_TEAM);
    navigate('/');
  };

  const value = {
    brief,
    setBrief,
    team,
    activeMemberId,
    setActiveMemberId,
    plan,
    inviteCode,
    clashes,
    liveAudit,
    readinessScore,
    forwardingState,
    forwardToPage,
    launchAgentTrio,
    ensureDemoPlanLoaded,
    updateScheduleItem,
    addScheduleItem,
    deleteScheduleItem,
    resolveClash,
    sendBackForRework,
    runExtraAdvocatePass,
    updateCategoryBudget,
    toggleChecklistItem,
    assignChecklistOwner,
    addChecklistItem,
    addTeamMember,
    rebalanceWorkload,
    addHandoffNote,
    resetAll
  };

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvent must be used within EventProvider');
  return ctx;
}
