import { useMemo } from "react";
import { Contact } from "@/types";
import { contactsQuery } from "@/services/contactService";
import { useAuthStore } from "@/store/authStore";
import { useFirestoreSubscription } from "./useFirestoreSubscription";

export const useContacts = (connectionId: string | null) => {
  const userId = useAuthStore((s) => s.user?.uid);

  const query = useMemo(
    () => (userId && connectionId ? contactsQuery(userId, connectionId) : null),
    [userId, connectionId]
  );

  const { data, loading, error } = useFirestoreSubscription<Contact>(query);
  return { contacts: data, loading, error };
};
