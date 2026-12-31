
// THE SECRET TEMPLE — Firestore guest verification

window.Auth = (() => {
  const cleanUser = value => String(value || "")
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "");

  const cleanCode = value => String(value || "")
    .normalize("NFC")
    .trim()
    .toLowerCase();

  async function verify(username, code) {
    const user = cleanUser(username);

    const record = await window.GreetingDatabase.getGreeting(user);

    if (!record || cleanCode(code) !== cleanCode(record.code)) {
      return { ok: false };
    }

    return {
      ok: true,
      username: user,
      greeting: record.greeting
    };
  }

  return { verify, cleanUser };
})();
