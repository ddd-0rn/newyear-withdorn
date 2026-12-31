const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const {setGlobalOptions} = require("firebase-functions/v2");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore, FieldValue, Timestamp} = require("firebase-admin/firestore");
const crypto = require("node:crypto");

initializeApp();
setGlobalOptions({region: "asia-southeast1", maxInstances: 5});

const codeHmacKey = defineSecret("SECRET_CODE_HMAC_KEY");
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

function normalizeUsername(value) {
  return String(value || "").normalize("NFC").trim().toLowerCase().replace(/^@+/, "");
}

function normalizeCode(value) {
  return String(value || "").normalize("NFC").trim().toLowerCase();
}

function digest(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function makeVerifier(username, code, key) {
  return crypto.createHmac("sha256", key)
      .update(`${username}\n${normalizeCode(code)}`, "utf8")
      .digest();
}

function safeEqualHex(expectedHex, suppliedBuffer) {
  if (typeof expectedHex !== "string" || !/^[a-f0-9]{64}$/i.test(expectedHex)) {
    return false;
  }
  const expected = Buffer.from(expectedHex, "hex");
  return expected.length === suppliedBuffer.length &&
    crypto.timingSafeEqual(expected, suppliedBuffer);
}

exports.verifyAndGetGreeting = onCall({
  secrets: [codeHmacKey],
  enforceAppCheck: false,
  timeoutSeconds: 15,
  memory: "256MiB",
}, async (request) => {
  const username = normalizeUsername(request.data?.username);
  const code = normalizeCode(request.data?.code);
  const requestId = String(request.data?.requestId || "");

  if (!username || username.length > 30 || !code || code.length > 200 ||
      !/^[a-z0-9._]+$/.test(username) ||
      !/^[a-z0-9-]{8,80}$/.test(requestId)) {
    throw new HttpsError("invalid-argument", "กรุณาตรวจสอบข้อมูลที่กรอก");
  }

  const db = getFirestore();
  const now = Date.now();
  const limitRef = db.collection("verification_limits").doc(digest(username));

  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(limitRef);
    const data = snap.exists ? snap.data() : {};
    const windowStarted = data.windowStartedAt?.toMillis?.() || 0;
    const count = now - windowStarted >= WINDOW_MS ? 0 : (data.attempts || 0);
    if (count >= MAX_ATTEMPTS) return false;
    tx.set(limitRef, {
      windowStartedAt: count === 0 ? Timestamp.fromMillis(now) : data.windowStartedAt,
      attempts: count + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return true;
  });

  if (!allowed) {
    throw new HttpsError("resource-exhausted", "ลองใหม่อีกครั้งในภายหลัง");
  }

  const match = await db.collection("greetings")
      .where("usernameNormalized", "==", username)
      .limit(2)
      .get();

  if (match.size !== 1) return {ok: false};

  const greetingDoc = match.docs[0];
  const record = greetingDoc.data();
  if (record.isActive !== true) return {ok: false};
  const candidate = makeVerifier(username, code, codeHmacKey.value());
  if (!safeEqualHex(record.secretCodeVerifier, candidate)) return {ok: false};

  const logRef = db.collection("access_logs").doc(requestId);
  const greetingRef = greetingDoc.ref;
  const result = await db.runTransaction(async (tx) => {
    const priorLog = await tx.get(logRef);
    if (!priorLog.exists) {
      tx.update(greetingRef, {
        openCount: FieldValue.increment(1),
        firstOpenedAt: record.firstOpenedAt || FieldValue.serverTimestamp(),
        lastOpenedAt: FieldValue.serverTimestamp(),
      });
      tx.create(logRef, {
        greetingId: greetingDoc.id,
        username: record.username,
        event: "greeting_opened",
        success: true,
        timestamp: FieldValue.serverTimestamp(),
      });
    }
    return {ok: true, username: record.username, greeting: record.greeting};
  });

  return result;
});
