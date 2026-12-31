const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
let greeting = "", run = 0;
const logAttempt = username => {
  window.LoginLogger?.log(Auth.cleanUser(username), false);
};

$("sound").onclick = e => {
  const on = FX.toggle();
  e.target.textContent = on ? "ปิดเสียง" : "เปิดเสียง";
  e.target.setAttribute("aria-pressed", on);
};
$("peek").onclick = e => {
  const show = $("code").type === "password";
  $("code").type = show ? "text" : "password";
  e.target.textContent = show ? "ซ่อน" : "ดู";
};
$("moon").onclick = () => { FX.burst(); FX.tone(988); $("msg").textContent = "ดวงจันทร์กระซิบ: ลองย้อนอ่านแชตดูสิ"; };

$("altar").onsubmit = async e => {
  e.preventDefault();
  const user = $("user").value, code = $("code").value, msg = $("msg"), btn = $("open");
  if (!Auth.cleanUser(user) || !code.trim()) {
    msg.textContent = "กรอกทั้งชื่อ Instagram และรหัสลับก่อนนะ";
    return $(Auth.cleanUser(user) ? "code" : "user").focus();
  }
  btn.disabled = true; btn.textContent = "อักษรโบราณกำลังตรวจสอบ…"; msg.textContent = "";
  try {
    const res = await Auth.verify(user, code);
    if (!res.ok) {
      window.LoginLogger?.log(Auth.cleanUser(user), false);
      msg.textContent = "ประตูไม่ขยับ ชื่อหรือรหัสไม่ตรงกัน ลองตรวจอีกครั้ง";
      FX.tone(110, 0, .4);
      return;
    }
    window.LoginLogger?.log(Auth.cleanUser(user), true);
    greeting = res.greeting;
        document.activeElement.blur();
    $("gate").inert = true;
    document.querySelector(".temple").scrollIntoView({ block: "center", behavior: "smooth" });
    btn.textContent = "ประตูตื่นแล้ว";
    await wait(400);
    document.body.classList.add("opening"); FX.unlock();
    await wait(900); FX.burst();
    await wait(1600);
    $("gate").hidden = true; $("chamber").hidden = false; scrollTo(0, 0);
    $("hello").textContent = `ยินดีต้อนรับ @${res.username} คัมภีร์นี้เป็นของคุณ`;
    $("hello").focus();
  } catch {
    msg.textContent = "เชื่อมต่อวิหารไม่ได้ ลองใหม่อีกครั้ง";
  } finally {
    if ($("chamber").hidden) { btn.disabled = false; btn.textContent = "ปลุกประตู"; }
  }
};

$("seal").onclick = async () => {
  const id = ++run, out = $("text");
  $("seal").hidden = true; $("scroll").hidden = false; $("skip").hidden = false;
  $("full").textContent = greeting; out.textContent = "";
  await wait(50); $("scroll").classList.add("open"); await wait(900);
  // Split by grapheme so Thai vowels, tone marks and emoji stay intact.
  const parts = window.Intl?.Segmenter
    ? Array.from(new Intl.Segmenter("th").segment(greeting), s => s.segment)
    : greeting.split(/(\s+)/);
  for (const ch of parts) {
    if (id !== run) return;
    out.textContent += ch;
    await wait(35);
  }
  $("skip").hidden = true;
};
$("skip").onclick = () => { run++; $("text").textContent = greeting; $("skip").hidden = true; };
$("leave").onclick = () => location.reload(); // clears the greeting from the page
