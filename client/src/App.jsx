import { useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import AuthPage from "./pages/AuthPage.jsx";
import GeneratorPage from "./pages/GeneratorPage.jsx";

// Signed-out visitors can open the sign-in page with #/auth. Once signed in,
// that hash is cleared so the generator shows.
function Shell() {
  const { user } = useAuth();
  const route = useHashRoute();

  useEffect(() => {
    if (user && route === "#/auth") window.location.hash = "";
  }, [user, route]);

  if (!user && route === "#/auth") return <AuthPage />;
  return <GeneratorPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
