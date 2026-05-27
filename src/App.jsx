import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthProvider";
import { UserProvider } from "./context/UserProvider";
import { CinemaProvider } from "./context/CinemaProvider";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SessionsPage from "./pages/SessionsPage";
import SeatingPage from "./pages/SeatingPage";
import BookingsPage from "./pages/BookingsPage";
import AdminPage from "./pages/AdminPage";
import LogoutPage from "./pages/LogoutPage";

import Layout from './components/Layout'
import AuthRedirect from "./components/AuthRedirect";


export default function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <CinemaProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#181818',
                  color: '#f0ece0',
                  border: '1px solid #2a2a2a',
                  fontFamily: "'DM Mono', monospace",
                  fontSize: '0.82rem',
                },
                success: { iconTheme: { primary: '#e8a820', secondary: '#080808' } },
                error:   { iconTheme: { primary: '#e05252', secondary: '#080808' } },
              }}
            />
            <Routes>
              <Route path="/" element={<AuthRedirect />} />
              <Route element={<Layout />}>  
                <Route path="/sessions" element={<SessionsPage />} />
                <Route path="/sessions/:sessionId" element={<SeatingPage />} />
                <Route path="/sessions/:sessionId/bookings" element={<BookingsPage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Route>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/logout" element={<LogoutPage />} />
            </Routes>
          </BrowserRouter>
        </CinemaProvider>
      </UserProvider>
    </AuthProvider>
  );
}