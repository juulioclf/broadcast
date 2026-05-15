import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  writeBatch,
  serverTimestamp,
  Query,
} from "firebase/firestore";
import { db } from "./firebase";
import { ConnectionFormData } from "@/types";

const COLLECTION = "connections";

export const connectionsQuery = (userId: string): Query =>
  query(
    collection(db, COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

export const createConnection = async (
  userId: string,
  data: ConnectionFormData
): Promise<string> => {
  const ref = await addDoc(collection(db, COLLECTION), {
    userId,
    name: data.name.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateConnection = async (
  id: string,
  data: ConnectionFormData
): Promise<void> => {
  await updateDoc(doc(db, COLLECTION, id), {
    name: data.name.trim(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteConnection = async (
  userId: string,
  connectionId: string
): Promise<void> => {
  const batch = writeBatch(db);

  const [contactsSnap, messagesSnap] = await Promise.all([
    getDocs(
      query(
        collection(db, "contacts"),
        where("userId", "==", userId),
        where("connectionId", "==", connectionId)
      )
    ),
    getDocs(
      query(
        collection(db, "messages"),
        where("userId", "==", userId),
        where("connectionId", "==", connectionId)
      )
    ),
  ]);

  contactsSnap.forEach((d) => batch.delete(d.ref));
  messagesSnap.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(db, COLLECTION, connectionId));

  await batch.commit();
};
