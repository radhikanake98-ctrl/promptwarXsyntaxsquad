export const EVENT_TYPES = [
  { id: 'college_fest', label: 'College Fest', tagline: 'Stages, stalls & crowd', defaultFormality: 'official', basePerGuest: 420, minFloor: 25000 },
  { id: 'workshop', label: 'Workshop', tagline: 'Sessions, AV & kits', defaultFormality: 'official', basePerGuest: 320, minFloor: 8000 },
  { id: 'party', label: 'Party', tagline: 'Music, food & vibe', defaultFormality: 'unofficial', basePerGuest: 650, minFloor: 10000 },
  { id: 'conference', label: 'Official Seminar', tagline: 'Keynotes & VIPs', defaultFormality: 'official', basePerGuest: 850, minFloor: 35000 },
  { id: 'hackathon', label: 'Hackathon', tagline: 'Power, Wi-Fi & meals', defaultFormality: 'official', basePerGuest: 520, minFloor: 20000 },
  { id: 'cultural_night', label: 'Cultural Night', tagline: 'Acts & lighting', defaultFormality: 'unofficial', basePerGuest: 540, minFloor: 18000 }
];

export const PRIORITY_MODES = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'food_first', label: 'Food First' },
  { id: 'production_first', label: 'Stage & AV First' },
  { id: 'lean', label: 'Cost-Saver' }
];

export const DEFAULT_TEAM = [
  { id: 'tm-1', name: 'Aarav', role: 'Lead', avatar: 'AA', color: '#B8472A' },
  { id: 'tm-2', name: 'Meera', role: 'Budget', avatar: 'ME', color: '#265C42' },
  { id: 'tm-3', name: 'Rohan', role: 'Tech & AV', avatar: 'RO', color: '#C08016' },
  { id: 'tm-4', name: 'Zoya', role: 'Ops', avatar: 'ZO', color: '#8A1C3B' }
];

export const PRESET_BRIEFS = [
  {
    id: 'preset-fest',
    label: 'College Fest',
    brief: {
      title: 'Aurelia College Fest',
      eventType: 'college_fest',
      formality: 'official',
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '20:00',
      venue: 'Main Auditorium & Quad',
      indoorOutdoor: 'hybrid',
      currency: 'INR',
      budget: 180000,
      guests: 350,
      priorityFocus: 'balanced',
      notes: 'Keynote, 8 stalls, evening band.'
    }
  },
  {
    id: 'preset-workshop',
    label: 'Workshop',
    brief: {
      title: 'AI Design Workshop',
      eventType: 'workshop',
      formality: 'official',
      date: '2026-12-16',
      startTime: '10:00',
      endTime: '16:30',
      venue: 'Innovation Lab 3B',
      indoorOutdoor: 'indoor',
      currency: 'INR',
      budget: 45000,
      guests: 60,
      priorityFocus: 'production_first',
      notes: 'Wi-Fi, power strips, lunch & certificates.'
    }
  },
  {
    id: 'preset-party',
    label: 'Party',
    brief: {
      title: 'Terrace Winter Party',
      eventType: 'party',
      formality: 'unofficial',
      date: '2026-12-19',
      startTime: '18:30',
      endTime: '23:30',
      venue: 'Skyline Terrace',
      indoorOutdoor: 'outdoor',
      currency: 'INR',
      budget: 65000,
      guests: 80,
      priorityFocus: 'food_first',
      notes: 'DJ, mocktail bar, warm lights.'
    }
  }
];

export function formatMoney(amount) {
  const safe = Math.round(Number(amount) || 0);
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function timeToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

export function minutesToTime(mins) {
  const clamped = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function detectScheduleClashes(scheduleItems) {
  const clashes = [];
  const sameDayItems = scheduleItems.filter((item) => item.phase === 'during' && item.startTime && item.endTime);

  for (let i = 0; i < sameDayItems.length; i++) {
    for (let j = i + 1; j < sameDayItems.length; j++) {
      const a = sameDayItems[i];
      const b = sameDayItems[j];
      const aStart = timeToMinutes(a.startTime);
      const aEnd = timeToMinutes(a.endTime);
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);

      const overlaps = aStart < bEnd && bStart < aEnd;
      if (overlaps && a.location && b.location && a.location.toLowerCase() === b.location.toLowerCase()) {
        clashes.push({
          id: `clash-loc-${a.id}-${b.id}`,
          severity: 'high',
          type: 'Venue Clash',
          itemAId: a.id,
          itemBId: b.id,
          message: `"${a.title}" (${a.startTime}–${a.endTime}) overlaps "${b.title}" at ${a.location}.`
        });
      } else if (overlaps && a.ownerId && b.ownerId && a.ownerId === b.ownerId) {
        clashes.push({
          id: `clash-owner-${a.id}-${b.id}`,
          severity: 'high',
          type: 'Owner Clash',
          itemAId: a.id,
          itemBId: b.id,
          message: `${a.ownerName} is double-booked on "${a.title}" & "${b.title}".`
        });
      } else if (!overlaps) {
        const gap = Math.min(Math.abs(bStart - aEnd), Math.abs(aStart - bEnd));
        if (gap > 0 && gap < 10 && a.location === b.location) {
          clashes.push({
            id: `clash-buf-${a.id}-${b.id}`,
            severity: 'medium',
            type: 'Tight Buffer',
            itemAId: a.id,
            itemBId: b.id,
            message: `Only ${gap}m gap between "${a.title}" & "${b.title}".`
          });
        }
      }
    }
  }
  return clashes;
}

export function autoResolveScheduleClash(scheduleItems, clash) {
  const itemA = scheduleItems.find((i) => i.id === clash.itemAId);
  const itemB = scheduleItems.find((i) => i.id === clash.itemBId);
  if (!itemA || !itemB) return scheduleItems;

  const aEnd = timeToMinutes(itemA.endTime);
  const bStart = timeToMinutes(itemB.startTime);
  const bEnd = timeToMinutes(itemB.endTime);
  const durationB = Math.max(15, bEnd - bStart);
  const newStart = aEnd + 15;
  const newEnd = newStart + durationB;

  return scheduleItems.map((item) =>
    item.id === itemB.id
      ? {
          ...item,
          startTime: minutesToTime(newStart),
          endTime: minutesToTime(newEnd),
          reworkNote: 'Shifted +15m buffer'
        }
      : item
  );
}

function getBudgetTemplate(brief) {
  const { eventType, formality, priorityFocus, budget, guests } = brief;
  const isOfficial = formality === 'official';
  const totalBudget = Math.max(500, Number(budget) || 50000);
  const guestCount = Math.max(2, Number(guests) || 50);

  const typeMeta = EVENT_TYPES.find((t) => t.id === eventType) || EVENT_TYPES[0];
  const baselinePerGuest = typeMeta.basePerGuest * (isOfficial ? 1.12 : 0.92);
  const viableFloor = Math.max(typeMeta.minFloor, guestCount * baselinePerGuest * 0.72);

  const suggestedMinSpend = Math.round(Math.min(totalBudget * 0.86, Math.max(totalBudget * 0.72, viableFloor * 0.88)));
  const suggestedMaxSpend = Math.round(totalBudget * 0.96);

  let weights = {
    venue: isOfficial ? 0.22 : 0.20,
    catering: 0.30,
    production: eventType === 'workshop' ? 0.22 : 0.18,
    decor: eventType === 'party' || eventType === 'cultural_night' ? 0.14 : 0.08,
    logistics: isOfficial ? 0.12 : 0.08,
    experience: 0.08,
    contingency: 0.10
  };

  if (priorityFocus === 'food_first') {
    weights.catering += 0.09;
    weights.decor -= 0.03;
    weights.venue -= 0.04;
    weights.experience -= 0.02;
  } else if (priorityFocus === 'production_first') {
    weights.production += 0.09;
    weights.catering -= 0.05;
    weights.experience -= 0.02;
    weights.decor -= 0.02;
  } else if (priorityFocus === 'lean') {
    weights.contingency += 0.04;
    weights.decor -= 0.03;
    weights.experience -= 0.01;
  }

  const weightSum = Object.values(weights).reduce((a, b) => a + b, 0);

  const defs = [
    {
      key: 'venue',
      name: isOfficial ? 'Venue & Permits' : 'Venue Booking',
      sampleItems: isOfficial ? ['Hall fee', 'Safety NOC', 'Security'] : ['Space rent', 'Deposit']
    },
    {
      key: 'catering',
      name: 'Food & Drinks',
      sampleItems: ['Meals / snacks', 'Water & cups', 'Crew boxes']
    },
    {
      key: 'production',
      name: 'Sound, AV & Power',
      sampleItems: ['PA & mics', 'Cables', 'Batteries']
    },
    {
      key: 'decor',
      name: 'Decor & Signage',
      sampleItems: ['Stage backdrop', 'Signs', 'Badges']
    },
    {
      key: 'logistics',
      name: isOfficial ? 'Kits & Logistics' : 'Supplies & Ice',
      sampleItems: isOfficial ? ['Lanyards', 'First-aid'] : ['Ice & napkins', 'Trash bags']
    },
    {
      key: 'experience',
      name: eventType === 'party' ? 'Music & Games' : 'Speakers & Prizes',
      sampleItems: eventType === 'party' ? ['DJ / playlist', 'Photo props'] : ['Certificates', 'Prizes']
    },
    {
      key: 'contingency',
      name: 'Emergency Reserve',
      sampleItems: ['Buffer fund', 'Urgent buys']
    }
  ];

  const categories = defs.map((def) => {
    const share = weights[def.key] / weightSum;
    const allocated = Math.round(totalBudget * share);
    const recommendedMin = Math.round(allocated * (def.key === 'contingency' ? 0.8 : 0.78));
    const recommendedMax = Math.round(allocated * (def.key === 'contingency' ? 1.25 : 1.08));
    const initialSpent =
      def.key === 'venue' ? Math.round(allocated * 0.45) : def.key === 'catering' ? Math.round(allocated * 0.25) : 0;

    return {
      id: `cat-${def.key}`,
      key: def.key,
      name: def.name,
      allocated,
      recommendedMin,
      recommendedMax,
      spent: initialSpent,
      sampleItems: def.sampleItems
    };
  });

  const diff = totalBudget - categories.reduce((acc, c) => acc + c.allocated, 0);
  if (categories.length > 0) {
    categories[categories.length - 1].allocated += diff;
  }

  return {
    totalBudget,
    suggestedMinSpend,
    suggestedMaxSpend,
    viableFloor: Math.round(viableFloor),
    perGuestBudget: Math.round(totalBudget / guestCount),
    isTightBudget: totalBudget < viableFloor * 0.85,
    categories
  };
}

function buildSchedule(brief, team) {
  const safeTeam = team.length ? team : DEFAULT_TEAM;
  const pickOwner = (idx) => safeTeam[idx % safeTeam.length];
  const isOfficial = brief.formality === 'official';
  const startMin = timeToMinutes(brief.startTime || '09:30');
  const endMin = Math.max(startMin + 240, timeToMinutes(brief.endTime || '17:30'));
  const span = endMin - startMin;
  const venue = brief.venue || 'Main Venue';

  const preItems = [
    {
      id: 'sch-pre-1',
      phase: 'pre',
      dayLabel: 'T - 14 Days',
      startTime: '10:00',
      endTime: '11:30',
      title: isOfficial ? 'Venue Booking & Admin/Safety NOC' : 'Confirm Venue & Timing Rules',
      location: 'Admin Desk',
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      status: 'done',
      notes: 'Signed receipt saved.'
    },
    {
      id: 'sch-pre-2',
      phase: 'pre',
      dayLabel: 'T - 7 Days',
      startTime: '14:00',
      endTime: '15:30',
      title: 'Vendor Lock & Budget Sign-off',
      location: 'Team Sync',
      ownerId: pickOwner(1).id,
      ownerName: pickOwner(1).name,
      status: 'in_progress',
      notes: 'Confirm guest count cut-off.'
    },
    {
      id: 'sch-pre-3',
      phase: 'pre',
      dayLabel: 'T - 2 Days',
      startTime: '16:00',
      endTime: '17:30',
      title: 'AV Dry-Run & Cable Check',
      location: venue,
      ownerId: pickOwner(2).id,
      ownerName: pickOwner(2).name,
      status: 'planned',
      notes: 'Test mics, HDMI & Wi-Fi.'
    },
    {
      id: 'sch-pre-4',
      phase: 'pre',
      dayLabel: 'T - 1 Day',
      startTime: '18:00',
      endTime: '19:30',
      title: 'Decor Load-In & Kit Staging',
      location: venue,
      ownerId: pickOwner(3).id,
      ownerName: pickOwner(3).name,
      status: 'planned',
      notes: 'Label extension boxes & first-aid.'
    }
  ];

  const duringItems = [
    {
      id: 'sch-day-1',
      phase: 'during',
      dayLabel: 'Event Day',
      startTime: minutesToTime(startMin - 90),
      endTime: minutesToTime(startMin - 30),
      title: 'Crew Call & Soundcheck',
      location: venue,
      ownerId: pickOwner(2).id,
      ownerName: pickOwner(2).name,
      status: 'planned',
      notes: '30m buffer before doors.'
    },
    {
      id: 'sch-day-2',
      phase: 'during',
      dayLabel: 'Event Day',
      startTime: minutesToTime(startMin - 15),
      endTime: minutesToTime(startMin + 30),
      title: isOfficial ? 'Registration & VIP Check-In' : 'Doors Open & Welcome Drinks',
      location: 'Entry Gate',
      ownerId: pickOwner(3).id,
      ownerName: pickOwner(3).name,
      status: 'planned',
      notes: 'Offline guest list ready.'
    },
    {
      id: 'sch-day-3',
      phase: 'during',
      dayLabel: 'Event Day',
      startTime: minutesToTime(startMin + 30),
      endTime: minutesToTime(startMin + Math.round(span * 0.32)),
      title:
        brief.eventType === 'workshop'
          ? 'Opening & Module 1 Lab'
          : brief.eventType === 'party'
          ? 'Mixer & Opening Set'
          : 'Inaugural & Main Session',
      location: venue,
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      status: 'planned',
      notes: '15m buffer after.'
    },
    {
      id: 'sch-day-4',
      phase: 'during',
      dayLabel: 'Event Day',
      startTime: minutesToTime(startMin + Math.round(span * 0.32) + 15),
      endTime: minutesToTime(startMin + Math.round(span * 0.50)),
      title: 'Meals & Stage Reset',
      location: 'Dining Zone',
      ownerId: pickOwner(1).id,
      ownerName: pickOwner(1).name,
      status: 'planned',
      notes: 'Serve crew first.'
    },
    {
      id: 'sch-day-5',
      phase: 'during',
      dayLabel: 'Event Day',
      startTime: minutesToTime(startMin + Math.round(span * 0.50) + 15),
      endTime: minutesToTime(startMin + Math.round(span * 0.84)),
      title:
        brief.eventType === 'workshop'
          ? 'Module 2 & Live Demos'
          : brief.eventType === 'party'
          ? 'Peak DJ & Dance Floor'
          : 'Headliner & Finals',
      location: venue,
      ownerId: pickOwner(2).id,
      ownerName: pickOwner(2).name,
      status: 'planned',
      notes: 'Watch mic batteries.'
    },
    {
      id: 'sch-day-6',
      phase: 'during',
      dayLabel: 'Event Day',
      startTime: minutesToTime(startMin + Math.round(span * 0.84) + 15),
      endTime: minutesToTime(endMin),
      title: isOfficial ? 'Vote of Thanks & Dispersal' : 'Closing Track & Safe Rides',
      location: venue,
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      status: 'planned',
      notes: 'Check lost & found.'
    }
  ];

  const postItems = [
    {
      id: 'sch-post-1',
      phase: 'post',
      dayLabel: 'End +1h',
      startTime: minutesToTime(endMin + 15),
      endTime: minutesToTime(endMin + 75),
      title: 'Teardown & Gear Count',
      location: venue,
      ownerId: pickOwner(3).id,
      ownerName: pickOwner(3).name,
      status: 'planned',
      notes: 'Take room photos.'
    },
    {
      id: 'sch-post-2',
      phase: 'post',
      dayLabel: 'T + 1 Day',
      startTime: '11:00',
      endTime: '13:00',
      title: isOfficial ? 'Bill Settlement & GST Filing' : 'Vendor & Split Settlement',
      location: 'Team Sync',
      ownerId: pickOwner(1).id,
      ownerName: pickOwner(1).name,
      status: 'planned',
      notes: 'Compare spend vs Min/Max.'
    },
    {
      id: 'sch-post-3',
      phase: 'post',
      dayLabel: 'T + 3 Days',
      startTime: '15:00',
      endTime: '16:00',
      title: 'Thank-Yous & Debrief',
      location: 'Online',
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      status: 'planned',
      notes: 'Share photos.'
    }
  ];

  return [...preItems, ...duringItems, ...postItems];
}

function buildChecklist(brief, team) {
  const safeTeam = team.length ? team : DEFAULT_TEAM;
  const pickOwner = (idx) => safeTeam[idx % safeTeam.length];
  const isOfficial = brief.formality === 'official';
  const isOutdoor = brief.indoorOutdoor !== 'indoor';

  const items = [
    {
      id: 'chk-1',
      phase: 'pre',
      timing: '14d before',
      title: isOfficial ? 'Admin/Dean permit & safety NOC' : 'Confirm noise curfew & cap',
      category: 'Permits',
      forgottenRisk: 'high',
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      done: true,
      reworked: false
    },
    {
      id: 'chk-2',
      phase: 'pre',
      timing: '7d before',
      title: 'Lock caterer headcount clause',
      category: 'Catering',
      forgottenRisk: 'medium',
      ownerId: pickOwner(1).id,
      ownerName: pickOwner(1).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-3',
      phase: 'pre',
      timing: '3d before',
      title: '4x extension boards, gaffer tape & zip ties',
      category: 'Tech Essentials',
      forgottenRisk: 'high',
      ownerId: pickOwner(2).id,
      ownerName: pickOwner(2).name,
      done: false,
      reworked: true,
      advocateNote: 'Added by Devil’s Advocate'
    },
    {
      id: 'chk-4',
      phase: 'pre',
      timing: '2d before',
      title: 'HDMI/USB-C dongles & 12x AA mic batteries',
      category: 'Tech Essentials',
      forgottenRisk: 'high',
      ownerId: pickOwner(2).id,
      ownerName: pickOwner(2).name,
      done: false,
      reworked: true,
      advocateNote: 'Added by Devil’s Advocate'
    },
    {
      id: 'chk-5',
      phase: 'pre',
      timing: '1d before',
      title: 'Offline PDF guest list + QR backup',
      category: 'Entry',
      forgottenRisk: 'high',
      ownerId: pickOwner(3).id,
      ownerName: pickOwner(3).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-6',
      phase: 'pre',
      timing: '1d before',
      title: isOutdoor ? 'Rain tarps & canopy weights (Plan B)' : 'Check AC & backup power breaker',
      category: 'Contingency',
      forgottenRisk: 'high',
      ownerId: pickOwner(3).id,
      ownerName: pickOwner(3).name,
      done: false,
      reworked: true,
      advocateNote: 'Weather / power Plan B'
    },
    {
      id: 'chk-7',
      phase: 'during',
      timing: 'Doors -1h',
      title: 'First-aid kit, pins & crew water bottles',
      category: 'Safety',
      forgottenRisk: 'high',
      ownerId: pickOwner(3).id,
      ownerName: pickOwner(3).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-8',
      phase: 'during',
      timing: 'Doors -45m',
      title: 'Washroom, Wi-Fi & entry signs',
      category: 'Signage',
      forgottenRisk: 'medium',
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-9',
      phase: 'during',
      timing: 'Mid-event',
      title: 'Trash bags, tissues & extra napkins',
      category: 'Logistics',
      forgottenRisk: 'medium',
      ownerId: pickOwner(1).id,
      ownerName: pickOwner(1).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-10',
      phase: 'post',
      timing: 'End +30m',
      title: 'Collect borrowed cables & check lost-and-found',
      category: 'Teardown',
      forgottenRisk: 'high',
      ownerId: pickOwner(2).id,
      ownerName: pickOwner(2).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-11',
      phase: 'post',
      timing: 'T + 24h',
      title: isOfficial ? 'Collect GST bills & file report' : 'Settle petty cash & send photos',
      category: 'Finance',
      forgottenRisk: 'medium',
      ownerId: pickOwner(1).id,
      ownerName: pickOwner(1).name,
      done: false,
      reworked: false
    },
    {
      id: 'chk-12',
      phase: brief.eventType === 'party' ? 'during' : 'pre',
      timing: brief.eventType === 'party' ? 'Doors -30m' : '2d before',
      title:
        brief.eventType === 'party'
          ? 'Extra ice bags, openers & safe-ride card'
          : brief.eventType === 'workshop'
          ? 'Test Wi-Fi load & print fallback sheets'
          : 'MC cue sheet & VIP welcome packets',
      category: 'Special',
      forgottenRisk: 'high',
      ownerId: pickOwner(0).id,
      ownerName: pickOwner(0).name,
      done: false,
      reworked: true,
      advocateNote: 'High-impact detail'
    }
  ];

  return items;
}

export function runAgentTrioPipeline(brief, team = DEFAULT_TEAM) {
  const safeTeam = team.length ? team : DEFAULT_TEAM;
  const budgetPlan = getBudgetTemplate(brief);
  const schedule = buildSchedule(brief, safeTeam);
  const checklist = buildChecklist(brief, safeTeam);
  const isOfficial = brief.formality === 'official';
  const typeMeta = EVENT_TYPES.find((t) => t.id === brief.eventType) || EVENT_TYPES[0];

  const agentLogs = [
    {
      id: 'log-1',
      step: 1,
      agent: 'mastermind',
      agentName: 'MASTERMIND',
      badge: 'Architect',
      status: 'completed',
      title: `Split "${brief.title}" (${typeMeta.label} · ${isOfficial ? 'Official' : 'Unofficial'})`,
      detail: `Created 3 phases, ${formatMoney(budgetPlan.suggestedMinSpend)}–${formatMoney(budgetPlan.suggestedMaxSpend)} spend range, and assigned ${safeTeam.length} planners.`,
      targetPage: '/war-room'
    },
    {
      id: 'log-2',
      step: 2,
      agent: 'workhorse',
      agentName: 'WORKHORSE',
      badge: 'Executor',
      status: 'completed',
      title: `Built ${schedule.length} time slots, ${budgetPlan.categories.length} budget splits & ${checklist.length} tasks`,
      detail: `Scheduled ${brief.startTime}–${brief.endTime} for ${brief.guests} guests.`,
      targetPage: '/schedule'
    },
    {
      id: 'log-3',
      step: 3,
      agent: 'advocate',
      agentName: "DEVIL'S ADVOCATE",
      badge: 'Auditor',
      status: 'sent_back',
      title: 'Sent Work Back (3 Risks Found in Draft v1)',
      detail: 'Flagged 0m soundcheck buffer, missing mic batteries/dongles, and unprotected emergency reserve.',
      sentBackTo: 'MASTERMIND & WORKHORSE',
      reworkItems: [
        'Added 15m buffers between sessions',
        'Locked 10% Emergency Reserve',
        'Added Forgotten-Item Radar supplies'
      ]
    },
    {
      id: 'log-4',
      step: 4,
      agent: 'mastermind',
      agentName: 'MASTERMIND',
      badge: 'Re-Balanced',
      status: 'reworked',
      title: 'Balanced team workload',
      detail: `Distributed tasks evenly across ${safeTeam.map((m) => m.name).join(', ')}.`,
      targetPage: '/team'
    },
    {
      id: 'log-5',
      step: 5,
      agent: 'workhorse',
      agentName: 'WORKHORSE',
      badge: 'Fixed v2',
      status: 'reworked',
      title: 'Applied all fixes into v2 plan',
      detail: `Reserve locked at ${formatMoney(budgetPlan.categories.find((c) => c.key === 'contingency')?.allocated || 0)}.`,
      targetPage: '/checklist'
    },
    {
      id: 'log-6',
      step: 6,
      agent: 'advocate',
      agentName: "DEVIL'S ADVOCATE",
      badge: 'Approved',
      status: 'verified',
      title: budgetPlan.isTightBudget ? 'Approved (Lean Budget)' : 'Verified — Ready to Execute',
      detail: `0 clashes · Safe spend: ${formatMoney(budgetPlan.suggestedMinSpend)}–${formatMoney(budgetPlan.suggestedMaxSpend)}.`,
      targetPage: '/brief'
    }
  ];

  const handoffNotes = [
    {
      id: 'note-1',
      author: 'Mastermind AI',
      time: 'Now',
      message: `Plan ready for ${brief.guests} guests (${formatMoney(budgetPlan.totalBudget)}).`
    },
    {
      id: 'note-2',
      author: "Devil's Advocate AI",
      time: 'Now',
      message: isOfficial
        ? 'Official mode: keep admin NOC & GST bills handy.'
        : 'Unofficial mode: watch noise curfew & closing rides.'
    }
  ];

  return {
    brief: { ...brief, currency: 'INR' },
    budgetPlan,
    schedule,
    checklist,
    agentLogs,
    handoffNotes,
    generatedAt: new Date().toISOString(),
    reworkCount: 3,
    auditRound: 1
  };
}

export function runLiveAdvocateAudit(plan, team) {
  const clashes = detectScheduleClashes(plan.schedule);
  const totalAllocated = plan.budgetPlan.categories.reduce((s, c) => s + Number(c.allocated || 0), 0);
  const totalSpent = plan.budgetPlan.categories.reduce((s, c) => s + Number(c.spent || 0), 0);
  const overspentCats = plan.budgetPlan.categories.filter((c) => c.spent > c.recommendedMax || c.allocated > c.recommendedMax);
  const underspentCats = plan.budgetPlan.categories.filter((c) => c.allocated < c.recommendedMin);
  const pendingHighRisk = plan.checklist.filter((c) => c.forgottenRisk === 'high' && !c.done);

  const counts = {};
  team.forEach((m) => (counts[m.id] = 0));
  [...plan.schedule, ...plan.checklist].forEach((item) => {
    if (item.ownerId) counts[item.ownerId] = (counts[item.ownerId] || 0) + 1;
  });
  const totalTasks = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const overloaded = team.filter((m) => (counts[m.id] || 0) / totalTasks > 0.42);

  const findings = [];
  if (clashes.length > 0) {
    findings.push({ severity: 'high', area: 'Schedule', message: `${clashes.length} clash(es) found.` });
  }
  if (totalAllocated > plan.budgetPlan.totalBudget || totalSpent > plan.budgetPlan.suggestedMaxSpend) {
    findings.push({ severity: 'high', area: 'Budget', message: `Over budget (${formatMoney(totalAllocated)} / ${formatMoney(plan.budgetPlan.totalBudget)}).` });
  }
  if (overspentCats.length > 0) {
    findings.push({ severity: 'medium', area: 'Max Spend', message: `${overspentCats.map((c) => c.name).join(', ')} above Max.` });
  }
  if (underspentCats.length > 0) {
    findings.push({ severity: 'medium', area: 'Min Spend', message: `${underspentCats.map((c) => c.name).join(', ')} below Min.` });
  }
  if (overloaded.length > 0) {
    findings.push({ severity: 'medium', area: 'Team Load', message: `${overloaded.map((m) => m.name).join(', ')} overloaded.` });
  }
  if (pendingHighRisk.length > 0) {
    findings.push({ severity: 'low', area: 'Checklist', message: `${pendingHighRisk.length} high-risk items pending.` });
  }

  return {
    passed: findings.filter((f) => f.severity === 'high').length === 0,
    findings,
    checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}

export function computeReadinessScore(plan, team) {
  if (!plan) return 0;
  let score = 100;
  score -= detectScheduleClashes(plan.schedule).length * 14;

  const totalAllocated = plan.budgetPlan.categories.reduce((s, c) => s + Number(c.allocated || 0), 0);
  if (totalAllocated > plan.budgetPlan.totalBudget) score -= 18;
  score -= plan.budgetPlan.categories.filter((c) => c.spent > c.recommendedMax || c.allocated > c.recommendedMax).length * 5;

  const doneChecklist = plan.checklist.filter((c) => c.done).length;
  const checklistRatio = plan.checklist.length ? doneChecklist / plan.checklist.length : 1;
  score -= Math.round((1 - checklistRatio) * 18);

  const counts = {};
  team.forEach((m) => (counts[m.id] = 0));
  [...plan.schedule, ...plan.checklist].forEach((i) => {
    if (i.ownerId) counts[i.ownerId] = (counts[i.ownerId] || 0) + 1;
  });
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const maxShare = Math.max(...Object.values(counts).map((v) => v / total));
  if (maxShare > 0.45) score -= 10;

  return Math.max(24, Math.min(100, Math.round(score)));
}
