import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LearnPage } from './pages/LearnPage';
import { ProgressPage } from './pages/ProgressPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { CommunityPage } from './pages/CommunityPage';
import { useAuthStore } from './store';

// Initialize demo account
const initDemoUser = () => {
  const existingUsers = JSON.parse(localStorage.getItem('lingo_users') || '[]');
  const demoExists = existingUsers.find((u: any) => u.email === 'demo@lingo.com');
  if (!demoExists) {
    const demoUser = {
      id: 'u_demo',
      username: 'Demo学习者',
      email: 'demo@lingo.com',
      password: 'demo123',
      avatar: '🎓',
      role: 'student',
      nativeLanguage: 'en',
      learningLanguages: ['en', 'ja', 'ko'],
      currentLanguage: 'en',
      currentLevel: { en: 'beginner', ja: 'beginner', ko: 'beginner' },
      xp: 850,
      level: 2,
      streak: 7,
      lastActiveDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      achievements: ['a1', 'a2', 'a3'],
      dailyGoal: 3,
    };
    localStorage.setItem('lingo_users', JSON.stringify([...existingUsers, demoUser]));
  }
};

const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
};

const RedirectIfAuth = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

function App() {
  useEffect(() => {
    initDemoUser();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuth>
              <LoginPage />
            </RedirectIfAuth>
          }
        />
        <Route
          path="/register"
          element={
            <RedirectIfAuth>
              <RegisterPage />
            </RedirectIfAuth>
          }
        />

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<CourseDetailPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/community" element={<CommunityPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
