import { Timestamp } from "firebase/firestore";

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface Connection {
  id: string;
  userId: string;
  name: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Contact {
  id: string;
  userId: string;
  connectionId: string;
  name: string;
  phone: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type MessageStatus = "sent" | "scheduled";

export interface Message {
  id: string;
  userId: string;
  connectionId: string;
  content: string;
  contactIds: string[];
  status: MessageStatus;
  scheduledAt: Timestamp | null;
  sentAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type ConnectionFormData = Pick<Connection, "name">;

export type ContactFormData = Pick<Contact, "name" | "phone">;

export interface MessageFormData {
  content: string;
  contactIds: string[];
  scheduledAt: Date | null;
}
