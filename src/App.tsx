import type React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { RequireAuth } from "./components/RequireAuth";
import Home from "./pages/Home";
import Placeholder from "./pages/Placeholder";
import Share from "./pages/Share";
import Request from "./pages/Request";
import Discover from "./pages/Discover";
import Wallet from "./pages/Wallet";
import Welcome from "./pages/Welcome";
import Join from "./pages/Join";
import Login from "./pages/Login";
import Reset from "./pages/Reset";
import Guidelines from "./pages/Guidelines";
import Community from "./pages/Community";
import Member from "./pages/Member";
import Profile from "./pages/Profile";
import Exchanges from "./pages/Exchanges";
import ExchangeDetail from "./pages/ExchangeDetail";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";

const p = (title: string, note: string) => <Placeholder title={title} note={note} />;
const auth = (el: React.ReactElement) => <RequireAuth>{el}</RequireAuth>;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="welcome" element={<Welcome />} />
        <Route path="join" element={<Join />} />
        <Route path="login" element={<Login />} />
        <Route path="reset" element={<Reset />} />
        <Route path="guidelines" element={<Guidelines />} />
        <Route path="discover" element={<Discover />} />
        <Route path="explore" element={<Navigate to="/discover" replace />} />
        <Route path="community" element={<Community />} />
        <Route path="members/:id" element={<Member />} />
        <Route path="share" element={auth(<Share />)} />
        <Route path="request" element={auth(<Request />)} />
        <Route path="wallet" element={auth(<Wallet />)} />
        <Route path="profile" element={auth(<Profile />)} />
        <Route path="exchanges" element={auth(<Exchanges />)} />
        <Route path="exchanges/:id" element={auth(<ExchangeDetail />)} />
        <Route path="notifications" element={auth(<Notifications />)} />
        <Route path="settings" element={auth(<Settings />)} />
        <Route path="admin" element={<RequireAuth admin><Admin /></RequireAuth>} />
        <Route path="how-it-works" element={p("How it works", "Offer an hour of skill, earn credits, spend them on skills from others. 1 credit = 30 minutes.")} />
        <Route path="about" element={p("About DGA", "DGA Intelligence, DGA Lab and DGA Community.")} />
        <Route path="resources" element={p("Resources", "Educational material and community resources.")} />
        <Route path="*" element={p("Page not found", "That page doesn't exist.")} />
      </Route>
    </Routes>
  );
}
