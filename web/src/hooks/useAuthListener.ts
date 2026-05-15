import { useEffect } from "react";
import { onAuthChanged } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

export const useAuthListener = () => {
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    return onAuthChanged((user) => {
      setUser(user);
      setLoading(false);
    });
  }, [setUser, setLoading]);
};
