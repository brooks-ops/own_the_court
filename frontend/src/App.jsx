import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import CourtDetail from "./pages/CourtDetail.jsx";
import Courts from "./pages/Courts.jsx";
import Home from "./pages/Home.jsx";
import King from "./pages/King.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import Profile from "./pages/Profile.jsx";
import Skills from "./pages/Skills.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courts" element={<Courts />} />
        <Route path="/courts/:id" element={<CourtDetail />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/king" element={<King />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Layout>
  );
}
