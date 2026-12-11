import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";

export function useShellLogout() {
  const { user, loading, handleLogout } = useAuth();
  const [error, setError] = useState("");

  const handleLogoutClick = async () => {
    setError("");
    const result = await handleLogout();
    if (result.success) {
      window.location.assign("/login");
    } else {
      setError(result.message);
    }
  };

  return {
    user,
    logoutLoading: loading,
    logoutError: error,
    handleLogoutClick,
  };
}
