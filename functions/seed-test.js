const admin = require("firebase-admin");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const secretFile = path.join(__dirname, ".secret.local");
const secretText = fs.readFileSync(secretFile, "utf8");
const match = secretText.match(/^SECRET_CODE_HMAC_KEY=(.+)$/m);

if (!match) {
  throw new Error("ไม่พบ SECRET_CODE_HMAC_KEY ใน .secret.local");
}

const key = match[1].trim();
const username = "temple_test";
const code = "newyear2027";

const verifier = crypto
  .createHmac("sha256", key)
  .update(`${username}\n${code}`, "utf8")
  .digest("hex");

process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";

admin.initializeApp({
  projectId: "newyear-ddd0rn",
});

async function main() {
  const db = admin.firestore();

  await db.collection("greetings").doc("test-temple-user").set({
    username: "temple_test",
    usernameNormalized: username,
    secretCodeVerifier: verifier,
    isActive: true,
    greeting: "Happy New Year 2027! Welcome to THE SECRET TEMPLE.",
    openCount: 0,
  });

  console.log("สร้างข้อมูลทดสอบสำเร็จ");
  console.log("Username: temple_test");
  console.log("Test code: newyear2027");
  console.log("Target: Firestore Emulator");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
