import { useEffect, useState } from "react";

// The app has two views and no router library: #/auth is the sign-in page.
export function useHashRoute() {
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const onChange = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}
