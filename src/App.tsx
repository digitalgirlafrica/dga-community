import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import Home from "./pages/Home";
import Placeholder from "./pages/Placeholder";
import Share from "./pages/Share";
import Request from "./pages/Request";
import Discover from "./pages/Discover";
import Wallet from "./pages/Wallet";
import Welcome from "./pages/Welcome";

const p = (title: string, note: string) => <Placeholder title={title} note={note} />;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="welcome" element={<Welcome />} />
        <Route path="join" element={<Navigate to="/welcome" replace />} />
        <Route path="discover" element={<Discover />} />
        <Route path="explore" element={<Navigate to="/discover" replace />} />
        <Route path="share" element={<Share />} />
        <Route path="request" element={<Request />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="profile" element={p("Profile", "Your profile, skills and settings arrive with member accounts in Phase 3 and 4.")} />
        <Route path="login" element={p("Log in", "Member authentication arrives in Phase 3.")} />
        <Route path="how-it-works" element={p("How it works", "The full exchange model explained. Planned for Phase 2.")} />
        <Route path="about" element={p("About DGA", "DGA Intelligence, DGA Lab and DGA Community. Phase 2.")} />
        <Route path="resources" element={p("Resources", "Educational material and community resources. Phase 2.")} />
        <Route path="*" element={p("Page not found", "That page doesn't exist.")} />
      </Route>
    </Routes>
  );
}
