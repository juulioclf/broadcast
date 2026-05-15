import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline, Box, CircularProgress } from "@mui/material";
import { Toaster } from "react-hot-toast";
import { theme } from "@/utils/theme";
import { useAuthListener } from "@/hooks/useAuthListener";
import { useAuthStore } from "@/store/authStore";
import { AuthPage } from "@/components/auth/AuthPage";
import { MainLayout } from "@/components/layout/MainLayout";
import { ConnectionsPage } from "@/components/connections/ConnectionsPage";
import { ContactsPage } from "@/components/contacts/ContactsPage";
import { MessagesPage } from "@/components/messages/MessagesPage";

const LoadingScreen = () => (
  <Box className="min-h-screen flex items-center justify-center">
    <CircularProgress size={40} />
  </Box>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuthStore();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuthStore();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/connections" replace />;
  return <>{children}</>;
};

const App = () => {
  useAuthListener();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route
            path="/auth"
            element={
              <PublicRoute>
                <AuthPage />
              </PublicRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/connections" replace />} />
            <Route path="connections" element={<ConnectionsPage />} />
            <Route path="contacts" element={<ContactsPage />} />
            <Route path="messages" element={<MessagesPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "10px",
            background: "#1e293b",
            color: "#f8fafc",
            fontSize: "14px",
          },
        }}
      />
    </ThemeProvider>
  );
};

export default App;
