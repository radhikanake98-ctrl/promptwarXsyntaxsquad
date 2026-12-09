import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EventProvider } from './context/EventContext';
import Layout from './components/Layout';
import IntakePage from './pages/IntakePage';
import WarRoomPage from './pages/WarRoomPage';
import SchedulePage from './pages/SchedulePage';
import BudgetPage from './pages/BudgetPage';
import ChecklistPage from './pages/ChecklistPage';
import TeamPage from './pages/TeamPage';
import BriefPage from './pages/BriefPage';

export default function App() {
  return (
    <BrowserRouter>
      <EventProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<IntakePage />} />
            <Route path="/war-room" element={<WarRoomPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/budget" element={<BudgetPage />} />
            <Route path="/checklist" element={<ChecklistPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/brief" element={<BriefPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </EventProvider>
    </BrowserRouter>
  );
}
