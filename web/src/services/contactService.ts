import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Query,
} from "firebase/firestore";
import { db } from "./firebase";
import { ContactFormData } from "@/types";

const COLLECTION = "contacts";

export const contactsQuery = (userId: string, connectionId: string): Query =>
  query(
    collection(db, COLLECTION),
    where("userId", "==", userId),
    where("connectionId", "==", connectionId),
    orderBy("createdAt", "desc")
  );

export const createContact = async (
  userId: string,
  connectionId: string,
  data: ContactFormData
): Promise<string> => {
  const ref = await addDoc(collection(db, COLLECTION), {
    userId,
    connectionId,
    name: data.name.trim(),
    phone: data.phone.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateContact = async (
  id: string,
  data: ContactFormData
): Promise<void> => {
  await updateDoc(doc(db, COLLECTION, id), {
    name: data.name.trim(),
    phone: data.phone.trim(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteContact = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION, id));
};
