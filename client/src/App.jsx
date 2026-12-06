import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import InterviewHistory from "./pages/InterviewHistory";
import InterviewDetails from "./pages/InterviewDetails";
import Resume from "./pages/Resume";
import JobDescriptions from "./pages/JobDescriptions";
import MatchAnalysis from "./pages/MatchAnalysis";
import NewInterview from "./pages/NewInterview";
import InterviewReport from "./pages/InterviewReport";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/interviews/:id/report"
              element={<InterviewReport />}
            />

            <Route
              path="/interviews/:id"
              element={<InterviewDetails />}
            />
            <Route path="/interviews/new" element={<NewInterview />} />
            <Route
              path="/interviews"
              element={<InterviewHistory />}
            />
            <Route path="/interviews/:id" element={<InterviewDetails />} />
            <Route
              path="/interviews/:id/report"
              element={<InterviewReport />}
            />
            <Route path="/resume" element={<Resume />} />
            <Route path="/job-descriptions" element={<JobDescriptions />} />
            <Route path="/match-analysis" element={<MatchAnalysis />} />

          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;