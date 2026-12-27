import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import '@fontsource/cairo/500.css';
import '@fontsource/cairo/700.css';
import '@fontsource/cairo/900.css';
import './index.css';
import Buzzer from './pages/Buzzer';
import Home from './pages/Home';
import Host from './pages/Host';
import Lobby from './pages/Lobby';
import Setup from './pages/Setup';
import Tv from './pages/Tv';
import TvRoom from './pages/TvRoom';

createRoot(document.getElementById('root')!).render(
  <HashRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/setup" element={<Setup />} />
      <Route element={<TvRoom />}>
        <Route path="/lobby/:roomCode" element={<Lobby />} />
        <Route path="/tv/:roomCode" element={<Tv />} />
      </Route>
      <Route path="/host/:roomCode" element={<Host />} />
      <Route path="/buzzer/:roomCode" element={<Buzzer />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </HashRouter>,
);
