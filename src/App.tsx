import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { TimelinePage } from './pages/TimelinePage';
import { EventDetailPage } from './pages/EventDetailPage';
import { FiguresPage } from './pages/FiguresPage';
import { FigureDetailPage } from './pages/FigureDetailPage';

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/figures" element={<FiguresPage />} />
          <Route path="/figures/:id" element={<FigureDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
