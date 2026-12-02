import { Route, Routes } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { HomePage } from '@/pages/HomePage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route
          path="channels"
          element={
            <PlaceholderPage
              title="Channels"
              description="Track channels arrive with the feed feature."
            />
          }
        />
        <Route
          path="buddy"
          element={
            <PlaceholderPage title="Study Buddy" description="Your AI study buddy arrives soon." />
          }
        />
        <Route
          path="alerts"
          element={
            <PlaceholderPage title="Alerts" description="Notifications arrive with that feature." />
          }
        />
        <Route
          path="profile"
          element={<PlaceholderPage title="Profile" description="Profiles arrive after auth." />}
        />
        <Route
          path="*"
          element={<PlaceholderPage title="Not found" description="That page doesn't exist." />}
        />
      </Route>
    </Routes>
  );
}
