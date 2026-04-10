import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import SetupWizard from './pages/SetupWizard';
import InterviewSession from './pages/InterviewSession';
import InterviewResult from './pages/InterviewResult';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/setup" element={<SetupWizard />} />
        <Route path="/interview" element={<InterviewSession />} />
        <Route path="/result" element={<InterviewResult />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
