import { useMemo } from "react";
import { Connection } from "@/types";
import { connectionsQuery } from "@/services/connectionService";
import { useAuthStore } from "@/store/authStore";
import { useFirestoreSubscription } from "./useFirestoreSubscription";

export const useConnections = () => {
  const userId = useAuthStore((s) => s.user?.uid);

  const query = useMemo(
    () => (userId ? connectionsQuery(userId) : null),
    [userId]
  );

  const { data, loading, error } = useFirestoreSubscription<Connection>(query);
  return { connections: data, loading, error };
};
