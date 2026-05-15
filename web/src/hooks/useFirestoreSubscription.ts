import { useEffect, useState } from "react";
import { Query, onSnapshot } from "firebase/firestore";

interface SubscriptionState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
}

const INITIAL_STATE = { data: [], loading: true, error: null };

export const useFirestoreSubscription = <T extends { id: string }>(
  query: Query | null
): SubscriptionState<T> => {
  const [state, setState] = useState<SubscriptionState<T>>(INITIAL_STATE);

  useEffect(() => {
    if (!query) {
      setState({ data: [], loading: false, error: null });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    const unsubscribe = onSnapshot(
      query,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as T[];
        setState({ data, loading: false, error: null });
      },
      (err) => setState({ data: [], loading: false, error: err.message })
    );

    return unsubscribe;
  }, [query]);

  return state;
};
