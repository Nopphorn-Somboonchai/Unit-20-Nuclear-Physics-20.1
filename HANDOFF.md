# HANDOFF — Unit 20.1 เสถียรภาพของนิวเคลียส

**สถานะ:** `R1 CLOSURE COMPLETE — READY FOR G2 (INITIAL COMMIT) APPROVAL` (2026-12-15)

งานพัฒนาและรอบปิดงานครบแล้ว ทั้งหมดอยู่ใน working tree เท่านั้น ยังไม่มี commit และ remote รายละเอียดอยู่ใน [PROJECT_STATE.md](PROJECT_STATE.md)

## 1. เปิดดูเว็บ

```bash
npm ci
npm run build
npm run serve      # http://localhost:8080
```

รันการทดสอบทั้งหมดด้วย `npm test && npm run test:e2e` ให้ปิด `npm run serve` ก่อน เพราะ E2E ใช้พอร์ต 8080

## 2. จุดที่ขอให้ตรวจ

1. **รายการที่รอตัดสิน 6 เรื่อง** — O-01 ถึง O-06 ใน [PROJECT_STATE.md](PROJECT_STATE.md) ข้อ 11 เรื่องสำคัญที่สุดคือ O-01 (ค่า E/A ของฮีเลียม-4)
2. **ค่า K-39** — เว็บใช้ 0.358265 u ซึ่งต่างจากเฉลยในคู่มือ (R1-D01) ครูที่สอนโดยใช้คู่มือควรทราบ
3. **SIM01, SIM02, INFO01** — การทดสอบอัตโนมัติใช้เฉพาะ Chromium

เนื้อหาและโจทย์ที่ผู้พัฒนาเขียนเองผ่านการ recheck แล้วและยอมรับตาม R1-D03

## 3. ขั้นตอนของเจ้าของโครงการหลังอนุมัติ G2

1. ถ้าแก้ไฟล์ใด ให้รัน `npm run build` ก่อน เพราะ `dist/bundle.js` และ `assets/styles/style.css` ต้องถูก commit ด้วย
2. สร้าง commit แรก โดยไม่ต้องรวม `R1_AI_DEVELOPER_PROMPT.md` และ `R1_IMPLEMENTATION_PLAN.md` ที่ root (แผนมีอยู่ใน `docs/` แล้ว) สร้าง repository บน GitHub ตั้ง remote แล้ว push
3. เปิด GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`
4. ตรวจหน้าเว็บจริงอีกครั้งหลัง deploy

## 4. กติกาสำหรับผู้พัฒนาคนถัดไป

- ค่าทุกค่าต้องคำนวณจาก `src/physics/` หรือมาจากหนังสือเรียนและคู่มือครู
- เพิ่มนิวไคลด์ได้เฉพาะเมื่อแหล่งข้อมูลให้มวลอะตอมไว้ และต้องระบุ `source`
- เมื่อแก้เนื้อหา ให้แก้แถวใน [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md) ด้วย
- ไม่แก้ `vendor/katex/` และ `.agents/skills/`
- key ใน Local Storage ต้องขึ้นต้นด้วย `u20_1_`
