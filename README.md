# Pre-test: Agentic AI Workflow Automation

แบบทดสอบก่อนเรียนสำหรับหลักสูตร Agentic AI Workflow Automation

## 🔗 ลิงก์สำคัญ

- **แบบทดสอบก่อนเรียน (Pre-test 10 ข้อ):** `https://coachsarm-hub.github.io/pre-test-agentic-ai/`
- **แบบประเมินแนวคิดและโจทย์โปรเจกต์ก่อนอบรม (25 ข้อ):** `https://coachsarm-hub.github.io/pre-test-agentic-ai/project-assessment/`
- **แบบคัดเลือกผู้เข้าอบรม (100 คะแนน / 20 นาที):** `https://coachsarm-hub.github.io/pre-test-agentic-ai/selection-test/`
- **Google Apps Script:** ใส่ URL หลัง Deploy
- **Google Sheet:** ใส่ URL ที่นี่

---

## 🚀 ขั้นตอนการติดตั้งทั้งหมด

### STEP 1 — สร้าง Google Sheet

1. ไปที่ [sheets.google.com](https://sheets.google.com) → สร้าง Spreadsheet ใหม่
2. ตั้งชื่อ เช่น `Pre-test Agentic AI`
3. คัดลอก **Sheet ID** จาก URL:
   ```
   https://docs.google.com/spreadsheets/d/[SHEET_ID_อยู่ตรงนี้]/edit
   ```

### STEP 2 — ตั้งค่า Google Apps Script

1. ไปที่ [script.google.com](https://script.google.com) → **New Project**
2. ลบโค้ดเดิมออก → วางเนื้อหาจากไฟล์ `google-apps-script.js`
3. แก้ไข:
   ```js
   const SHEET_ID   = "วาง SHEET_ID ที่นี่";
   const SHEET_NAME = "Pre-test Results";   // ชื่อ tab ที่ต้องการ
   ```
4. กด **Deploy → New Deployment**
   - Type: `Web App`
   - Execute as: `Me`
   - Who has access: `Anyone`
5. กด **Deploy** → อนุญาต Permission → คัดลอก **Web App URL**

### STEP 3 — แก้ไข index.html

เปิดไฟล์ `index.html` → บรรทัด:
```js
const APPS_SCRIPT_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";
```
เปลี่ยนเป็น URL จาก Step 2

### STEP 4 — Upload ขึ้น GitHub Pages

```bash
# ถ้ายังไม่มี repo
git init
git add .
git commit -m "Add pre-test"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

จากนั้น:
1. ไปที่ GitHub repo → **Settings → Pages**
2. Source: `Deploy from a branch` → Branch: `main` → Folder: `/ (root)`
3. กด **Save** → รอ 1-2 นาที → ได้ URL `https://YOUR_USERNAME.github.io/YOUR_REPO/`

---

## 📊 โครงสร้าง Google Sheet

| คอลัมน์ | ข้อมูล |
|---|---|
| A | Timestamp |
| B | ชื่อ-นามสกุล |
| C | เบอร์โทร |
| D | อีเมล |
| E | Line ID |
| F | อาชีพ |
| G | การศึกษา |
| H | ความคาดหวัง |
| I | คะแนน |
| J | คะแนนสูงสุด |
| K | เปอร์เซ็นต์ |
| L | ระดับ |
| M | คำตอบ (raw) |

---

## ⚠️ ข้อควรระวัง

- Apps Script ส่งอีเมลได้ **100 ฉบับ/วัน** (Gmail ฟรี)
- ถ้าต้องการส่งมากกว่า ใช้ **Google Workspace** หรือ **SendGrid**
- URL ของ Apps Script ควร **เก็บเป็นความลับ** (แม้จะเป็น Public)
- ทดสอบ endpoint ก่อนด้วย `doGet()` ใน browser

---

## 🛡️ ระบบป้องกันการทุจริตและสแกน AI Live (หน้าแบบคัดเลือก 100 คะแนน)

- **เฟส 1 (Client-Side):**
  - ลายน้ำแบบ Live พร้อม `Session ID` และเวลาปัจจุบันอัปเดตตลอดเวลา
  - บังคับโหมดเต็มจอ (Fullscreen) + ตรวจจับการแบ่งครึ่งหน้าจอ (Split-Screen)
  - `MutationObserver` สแกนหา Chrome Extension (เช่น ChatGPT/Monica/Sider) ที่แทรกเข้ามาในหน้าเว็บ
  - ป้องกันคลิกขวา, คัดลอก, วางข้อความ, พิมพ์/Save PDF และปุ่มลัดแคปหน้าจอ
  - เก็บ Telemetry พฤติกรรมการพิมพ์ (`Behavioral Risk 0–100`) และยุติการสอบอัตโนมัติเมื่อออกหน้าจอเกิน 3 ครั้ง
- **เฟส 2 (Apps Script + Gemini API — Optional):**
  - ตั้งค่า Script Property ชื่อ `GEMINI_API_KEY` ใน Apps Script (Project Settings → Script Properties) เพื่อให้ระบบวิเคราะห์ความเสี่ยงการใช้ AI และช่วยร่างคะแนน Rubric (0–75) ใส่ลงแท็บ `Selection Test` อัตโนมัติ

---

## 🗂️ โครงสร้างไฟล์

```
pre-test/
├── index.html                  ← หน้า Pre-test 10 ข้อ (GitHub Pages)
├── exam-guard.js               ← ลายน้ำ Live + ป้องกันแคปหน้าจอ & Extension Scanner
├── project-assessment/
│   └── index.html              ← หน้าแบบประเมินแนวคิด & โจทย์โปรเจกต์ 25 ข้อ
├── selection-test/
│   └── index.html              ← หน้าแบบคัดเลือกผู้เข้าอบรม (100 คะแนน / 20 นาที)
├── Code.gs                     ← วางใน script.google.com (ไม่ขึ้น GitHub)
└── README.md                   ← คู่มือนี้
```
