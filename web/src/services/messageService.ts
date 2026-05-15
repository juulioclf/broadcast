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
  Timestamp,
  Query,
} from "firebase/firestore";
import { db } from "./firebase";
import { MessageFormData, MessageStatus } from "@/types";

const COLLECTION = "messages";

export const messagesQuery = (
  userId: string,
  connectionId: string,
  statusFilter: MessageStatus | "all"
): Query => {
  const constraints = [
    where("userId", "==", userId),
    where("connectionId", "==", connectionId),
  ];
  if (statusFilter !== "all") {
    constraints.push(where("status", "==", statusFilter));
  }
  return query(
    collection(db, COLLECTION),
    ...constraints,
    orderBy("createdAt", "desc")
  );
};

export const createMessage = async (
  userId: string,
  connectionId: string,
  data: MessageFormData
): Promise<string> => {
  const isScheduled = data.scheduledAt !== null;
  const scheduledTimestamp = isScheduled
    ? Timestamp.fromDate(data.scheduledAt!)
    : null;

  const ref = await addDoc(collection(db, COLLECTION), {
    userId,
    connectionId,
    content: data.content.trim(),
    contactIds: data.contactIds,
    status: isScheduled ? "scheduled" : "sent",
    scheduledAt: scheduledTimestamp,
    sentAt: isScheduled ? null : serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateMessage = async (
  id: string,
  data: MessageFormData
): Promise<void> => {
  const isScheduled = data.scheduledAt !== null;
  const scheduledTimestamp = isScheduled
    ? Timestamp.fromDate(data.scheduledAt!)
    : null;

  await updateDoc(doc(db, COLLECTION, id), {
    content: data.content.trim(),
    contactIds: data.contactIds,
    status: isScheduled ? "scheduled" : "sent",
    scheduledAt: scheduledTimestamp,
    sentAt: isScheduled ? null : serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteMessage = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION, id));
};
