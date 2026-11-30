// ══════════════════════════════════════════════════════════════
//  Google Apps Script — Pre-test Backend
//  หลักสูตร Agentic AI Workflow Automation
//
//  วิธีใช้:
//  1. เปิด script.google.com → New Project → วางโค้ดนี้ทั้งหมด
//  2. แก้ไข SHEET_ID และ SHEET_NAME ให้ตรงกับ Google Sheet ของคุณ
//  3. Deploy → New Deployment → Web App
//     - Execute as: Me
//     - Who has access: Anyone
//  4. Copy "Web App URL" → ใส่ใน index.html ที่ APPS_SCRIPT_URL
// ══════════════════════════════════════════════════════════════

// ── CONFIG (แก้ไขตรงนี้) ────────────────────────────────────
const SHEET_ID    = "YOUR_GOOGLE_SHEET_ID_HERE";  // จาก URL ของ Google Sheet
const SHEET_NAME  = "Pre-test Results";            // ชื่อ tab ใน Sheet
const COURSE_NAME = "Agentic AI Workflow Automation";

// ── doPost: รับข้อมูลจาก HTML Form ─────────────────────────
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    saveToSheet(data);       // 1. บันทึกลง Google Sheets
    sendResultEmail(data);   // 2. ส่งอีเมลให้ผู้ทดสอบ
    // notifyInstructor(data); // 3. (Optional) แจ้งผู้สอน — เอา // ออกเพื่อเปิดใช้

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    console.error(err);
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ── doGet: health check (เปิด URL ใน browser เพื่อทดสอบ) ───
function doGet() {
  return ContentService
    .createTextOutput("Pre-test Backend is running ✅")
    .setMimeType(ContentService.MimeType.TEXT);
}

// ════════════════════════════════════════════════════════════
//  saveToSheet — บันทึกข้อมูลลง Google Sheets
// ════════════════════════════════════════════════════════════
function saveToSheet(data) {
  const ss    = SpreadsheetApp.openById(SHEET_ID);
  let   sheet = ss.getSheetByName(SHEET_NAME);

  // สร้าง sheet ใหม่พร้อม header ถ้ายังไม่มี
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      "Timestamp", "ชื่อ-นามสกุล", "เบอร์โทร", "อีเมล",
      "Line ID", "อาชีพ", "การศึกษา", "ความคาดหวัง",
      "คะแนน", "คะแนนสูงสุด", "เปอร์เซ็นต์", "ระดับ", "คำตอบ (raw)"
    ]);
    // จัดรูปแบบ header
    const header = sheet.getRange(1, 1, 1, 13);
    header.setBackground("#4f46e5").setFontColor("#ffffff").setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 160);  // Timestamp
    sheet.setColumnWidth(8, 300);  // ความคาดหวัง
  }

  const pct   = Math.round((data.score / data.total) * 100);
  const level = pct >= 80 ? "Advanced" : pct >= 50 ? "Intermediate" : "Beginner";

  sheet.appendRow([
    new Date(data.timestamp),
    data.name,
    data.phone,
    data.email,
    data.lineId || "-",
    data.job,
    data.edu,
    data.expect,
    data.score,
    data.total,
    pct + "%",
    level,
    data.answers
  ]);
}

// ════════════════════════════════════════════════════════════
//  sendResultEmail — ส่งอีเมลผลคะแนนให้ผู้ทดสอบ
// ════════════════════════════════════════════════════════════
function sendResultEmail(data) {
  if (!data.email) return;

  const pct     = Math.round((data.score / data.total) * 100);
  const level   = pct >= 80 ? "⭐ Advanced" : pct >= 50 ? "🔷 Intermediate" : "🌱 Beginner";
  const stars   = "⭐".repeat(data.score) + "☆".repeat(data.total - data.score);
  const subject = `[${COURSE_NAME}] ผลการทดสอบก่อนเรียน — ${data.name}`;
  const tsLocal = new Date(data.timestamp).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });

  const htmlBody = `
<!DOCTYPE html>
<html lang="th">
<head><meta charset="UTF-8"/></head>
<body style="font-family:'Segoe UI','Noto Sans Thai',sans-serif;background:#f8fafc;margin:0;padding:20px;">
<div style="max-width:580px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.1);">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#4f46e5,#06b6d4);padding:36px 32px;text-align:center;">
    <p style="color:rgba(255,255,255,.8);margin:0 0 8px;font-size:13px;">🤖 ${COURSE_NAME}</p>
    <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;">ผลการทดสอบก่อนเรียน</h1>
  </div>

  <!-- Body -->
  <div style="padding:32px;">
    <p style="margin:0 0 20px;font-size:16px;">สวัสดีคุณ <strong>${data.name}</strong> 👋</p>

    <!-- Score Card -->
    <div style="background:#f1f5ff;border:2px solid #4f46e5;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px;">
      <div style="font-size:52px;font-weight:800;color:#4f46e5;line-height:1;">${data.score} / ${data.total}</div>
      <div style="font-size:26px;margin:8px 0;">${stars}</div>
      <div style="font-size:14px;color:#64748b;">${pct}% &nbsp;·&nbsp; ระดับ ${level}</div>
    </div>

    <!-- Level Message -->
    <div style="border-left:4px solid #4f46e5;padding:12px 16px;background:#ede9fe;border-radius:0 8px 8px 0;margin-bottom:24px;font-size:14px;">
      ${getLevelMessage(pct, data.name)}
    </div>

    <!-- Info Table -->
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:24px;">
      <tr style="background:#f8fafc;">
        <td style="padding:8px 12px;font-weight:600;color:#64748b;width:38%;">อาชีพ</td>
        <td style="padding:8px 12px;">${data.job}</td>
      </tr>
      <tr>
        <td style="padding:8px 12px;font-weight:600;color:#64748b;">การศึกษา</td>
        <td style="padding:8px 12px;">${data.edu}</td>
      </tr>
      <tr style="background:#f8fafc;">
        <td style="padding:8px 12px;font-weight:600;color:#64748b;">ความคาดหวัง</td>
        <td style="padding:8px 12px;">${data.expect}</td>
      </tr>
      <tr>
        <td style="padding:8px 12px;font-weight:600;color:#64748b;">วันที่ทำแบบทดสอบ</td>
        <td style="padding:8px 12px;">${tsLocal}</td>
      </tr>
    </table>

    <p style="font-size:13px;color:#64748b;margin:0;">
      ขอบคุณที่ให้ความสนใจหลักสูตร <strong>${COURSE_NAME}</strong><br/>
      หากมีคำถามเพิ่มเติม กรุณาติดต่อผู้ดูแลหลักสูตร
    </p>
  </div>

  <!-- Footer -->
  <div style="background:#f1f5ff;padding:16px 32px;text-align:center;font-size:12px;color:#94a3b8;">
    อีเมลนี้ถูกส่งโดยอัตโนมัติ — กรุณาอย่าตอบกลับ
  </div>
</div>
</body>
</html>`;

  GmailApp.sendEmail(
    data.email,
    subject,
    `ผลการทดสอบ: ${data.score}/${data.total} (${pct}%) | ระดับ: ${level}`,
    {
      htmlBody: htmlBody,
      name: `ทีม ${COURSE_NAME}`
    }
  );
}

// ── Helper: ข้อความตามระดับคะแนน ────────────────────────────
function getLevelMessage(pct, name) {
  if (pct >= 80) {
    return `<strong>🏆 ยอดเยี่ยม!</strong> คุณ${name} มีพื้นฐาน Agentic AI ในระดับดีมาก หลักสูตรนี้จะต่อยอดทักษะของคุณให้แข็งแกร่งยิ่งขึ้น`;
  }
  if (pct >= 50) {
    return `<strong>👍 ดีมาก!</strong> คุณ${name} มีความรู้พื้นฐานที่ดี และจะได้เรียนรู้เชิงลึกเพิ่มเติมในหลักสูตรนี้`;
  }
  return `<strong>💪 ไม่ต้องกังวล!</strong> คุณ${name} หลักสูตรนี้ออกแบบมาให้เติมเต็มพื้นฐานของคุณอย่างครบถ้วน พร้อมเรียนได้เลย!`;
}

// ════════════════════════════════════════════════════════════
//  testDoPost — ทดสอบใน Apps Script Editor (กด "เรียกใช้" บนฟังก์ชันนี้)
//  ⚠️  ห้ามกด "เรียกใช้" บน doPost โดยตรง จะ Error เสมอ
// ════════════════════════════════════════════════════════════
function testDoPost() {
  const fakeData = {
    name:      "ทดสอบ ระบบ",
    phone:     "089-999-9999",
    email:     "test@example.com",   // ← เปลี่ยนเป็นอีเมลจริงเพื่อรับอีเมลทดสอบ
    lineId:    "@testuser",
    job:       "นักพัฒนาซอฟต์แวร์ / Developer",
    edu:       "ปริญญาตรี",
    expect:    "ต้องการเรียนรู้ระบบ Agentic AI",
    score:     7,
    total:     10,
    answers:   "1,1,2,0,1,2,1,1,1,2",
    timestamp: new Date().toISOString()
  };

  // จำลอง HTTP POST event
  const fakeEvent = { postData: { contents: JSON.stringify(fakeData) } };
  const result = doPost(fakeEvent);
  console.log("✅ Result:", result.getContent());
}

// ════════════════════════════════════════════════════════════
//  notifyInstructor — (Optional) แจ้งผู้สอนเมื่อมีคนทำแบบทดสอบ
//  เปิดใช้งาน: เอา // ออกจากบรรทัด notifyInstructor(data) ใน doPost()
// ════════════════════════════════════════════════════════════
function notifyInstructor(data) {
  const INSTRUCTOR_EMAIL = "YOUR_INSTRUCTOR_EMAIL@gmail.com";  // ← แก้ไขที่นี่
  const pct   = Math.round((data.score / data.total) * 100);
  const level = pct >= 80 ? "Advanced" : pct >= 50 ? "Intermediate" : "Beginner";

  GmailApp.sendEmail(
    INSTRUCTOR_EMAIL,
    `[Pre-test] ${data.name} ทำแบบทดสอบแล้ว — ${data.score}/${data.total} (${level})`,
    [
      `ผู้ทดสอบใหม่เข้าระบบ`,
      `ชื่อ      : ${data.name}`,
      `อีเมล     : ${data.email}`,
      `โทร       : ${data.phone}`,
      `Line ID   : ${data.lineId || "-"}`,
      `อาชีพ     : ${data.job}`,
      `การศึกษา  : ${data.edu}`,
      `คะแนน     : ${data.score}/${data.total} (${pct}%) — ${level}`,
      `ความคาดหวัง: ${data.expect}`,
    ].join("\n")
  );
}
