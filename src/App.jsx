import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Learn from './pages/Learn.jsx';
import Funding from './pages/Funding.jsx';
import FundingDetail from './pages/FundingDetail.jsx';
import Updates from './pages/Updates.jsx';
import GetStarted from './pages/GetStarted.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="learn" element={<Learn />} />
        <Route path="funding" element={<Funding />} />
        <Route path="funding/:slug" element={<FundingDetail />} />
        <Route path="updates" element={<Updates />} />
        <Route path="get-started" element={<GetStarted />} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
