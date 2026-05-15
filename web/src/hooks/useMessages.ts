import { useMemo } from "react";
import { Message, MessageStatus } from "@/types";
import { messagesQuery } from "@/services/messageService";
import { useAuthStore } from "@/store/authStore";
import { useFirestoreSubscription } from "./useFirestoreSubscription";

export const useMessages = (
  connectionId: string | null,
  statusFilter: MessageStatus | "all" = "all"
) => {
  const userId = useAuthStore((s) => s.user?.uid);

  const query = useMemo(
    () =>
      userId && connectionId
        ? messagesQuery(userId, connectionId, statusFilter)
        : null,
    [userId, connectionId, statusFilter]
  );

  const { data, loading, error } = useFirestoreSubscription<Message>(query);
  return { messages: data, loading, error };
};
