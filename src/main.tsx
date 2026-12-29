import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ThemeProvider } from './context/Theme';
import Dashboard from './pages/Dashboard';
import NewAnalysis from './pages/NewAnalysis';
import BatchUpload from './pages/BatchUpload';
import ReviewAnalysis from './pages/ReviewAnalysis';
import CandidateRankings from './pages/CandidateRankings';
import CandidateDetails from './pages/CandidateDetails';
import CandidateComparison from './pages/CandidateComparison';
import AnalysisHistory from './pages/AnalysisHistory';
import Settings from './pages/Settings';
import EmptyErrorStates from './pages/EmptyErrorStates';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analyses/new" element={<NewAnalysis />} />
            <Route path="/analyses/:id/upload" element={<BatchUpload />} />
            <Route path="/analyses/:id/review" element={<ReviewAnalysis />} />
            <Route path="/analyses/:id/rankings" element={<CandidateRankings />} />
            <Route path="/analyses/:id/compare" element={<CandidateComparison />} />
            <Route path="/candidates/:id" element={<CandidateDetails />} />
            <Route path="/history" element={<AnalysisHistory />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/states" element={<EmptyErrorStates />} />
            <Route path="*" element={<EmptyErrorStates />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
);
