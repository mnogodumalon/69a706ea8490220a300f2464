import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import StreckenPage from '@/pages/StreckenPage';
import ZielePage from '@/pages/ZielePage';
import LaufeinheitenPage from '@/pages/LaufeinheitenPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="strecken" element={<StreckenPage />} />
          <Route path="ziele" element={<ZielePage />} />
          <Route path="laufeinheiten" element={<LaufeinheitenPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}