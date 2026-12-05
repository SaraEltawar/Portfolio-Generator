import { useCallback, useEffect, useState } from "react";
import { listPortfolios } from "../services/api.js";

// The signed-in user's saved portfolios. Cleared on sign-out.
export function useSavedPortfolios(user) {
  const [saved, setSaved] = useState([]);

  const reload = useCallback(async () => {
    try {
      const { portfolios } = await listPortfolios();
      setSaved(portfolios);
    } catch {
      setSaved([]);
    }
  }, []);

  useEffect(() => {
    if (user) reload();
    else setSaved([]);
  }, [user, reload]);

  return { saved, reload };
}
