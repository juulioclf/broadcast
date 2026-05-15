import { Timestamp } from "firebase/firestore";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
dayjs.locale("pt-br");

export const formatDate = (timestamp: Timestamp | null): string => {
  if (!timestamp) return "—";
  return dayjs(timestamp.toDate()).format("DD/MM/YYYY HH:mm");
};

export const formatRelativeDate = (timestamp: Timestamp | null): string => {
  if (!timestamp) return "—";
  return dayjs(timestamp.toDate()).fromNow();
};

export const onlyDigits = (value: string): string => value.replace(/\D/g, "");

export const maskPhone = (value: string): string => {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

export const formatPhone = maskPhone;

export const isValidPhone = (value: string): boolean => {
  const digits = onlyDigits(value);
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99) return false;
  if (digits.length === 11 && digits[2] !== "9") return false;
  return true;
};

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
