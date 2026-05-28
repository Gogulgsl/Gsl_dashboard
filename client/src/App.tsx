import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ProgrammeProvider } from '@/contexts/ProgrammeContext';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import AtAGlance from '@/pages/AtAGlance';
import SchoolEnrollment from '@/pages/SchoolEnrollment';
import ZoneExecutive from '@/pages/ZoneExecutive';
import QuizResults from '@/pages/QuizResults';
import DocumentationTracker from '@/pages/DocumentationTracker';
import YearComparison from '@/pages/YearComparison';
import Roadmap from '@/pages/Roadmap';
import TeamsPage from '@/pages/TeamsPage';
import StemPipeline from '@/pages/StemPipeline';
import '@/styles/globals.css';
import type { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ProgrammeProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AtAGlance />} />
                <Route path="schools" element={<SchoolEnrollment />} />
                <Route path="zones" element={<ZoneExecutive />} />
                <Route path="stem-pipeline" element={<StemPipeline />} />
                <Route path="quizzes" element={<QuizResults />} />
                <Route path="documentation" element={<DocumentationTracker />} />
                <Route path="comparison" element={<YearComparison />} />
                <Route path="roadmap" element={<Roadmap />} />
                <Route path="teams" element={<TeamsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ProgrammeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
