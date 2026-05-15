import { onSchedule } from "firebase-functions/v2/scheduler";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

const processDueMessages = async (filterUserId?: string) => {
  const now = admin.firestore.Timestamp.now();

  let q = db
    .collection("messages")
    .where("status", "==", "scheduled")
    .where("scheduledAt", "<=", now) as FirebaseFirestore.Query;

  if (filterUserId) {
    q = q.where("userId", "==", filterUserId);
  }

  const snapshot = await q.get();
  if (snapshot.empty) return 0;

  const batch = db.batch();
  snapshot.docs.forEach((doc) => {
    batch.update(doc.ref, { status: "sent", sentAt: now, updatedAt: now });
  });
  await batch.commit();
  return snapshot.size;
};

export const processScheduledMessages = onSchedule(
  { schedule: "every 1 minutes", timeZone: "America/Sao_Paulo" },
  async () => {
    const count = await processDueMessages();
    logger.info(`Processed ${count} scheduled message(s).`);
  }
);

export const triggerMessageProcessing = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be authenticated.");
  }
  const processed = await processDueMessages(request.auth.uid);
  return { processed };
});
