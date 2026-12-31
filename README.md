# ⚛️ Interactive Physics Learning Portal (Unit 20.1)

> **รายวิชา ฟิสิกส์ 6 (ว33206) | บทที่ 20 ฟิสิกส์นิวเคลียร์ — หัวข้อ 20.1 เสถียรภาพของนิวเคลียส (Nuclear Stability)**

[![Standard](https://img.shields.io/badge/Physics_Learning_Standard-v1.13.0-orange.svg)](.agents/skills/physics-learning-standard/SKILL.md)
[![Status](https://img.shields.io/badge/Status-R1--POLISH_local_only-blue.svg)](#1-ข้อมูลและอัตลักษณ์ของโครงการ-project-identity)
[![Tests](https://img.shields.io/badge/Tests-225_Node_%2B_80_E2E-success.svg)](#8-การทดสอบและการตรวจสอบความถูกต้อง-validation-and-testing)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> [!IMPORTANT]
> **สถานะโครงการ `R1-POLISH · LOCAL ONLY`**
> พัฒนาครบ 4 ส่วนแล้ว ได้แก่ บทเรียน PART A–D, Simulations (SIM01, SIM02, INFO01), ฝึกทำโจทย์ 20 ข้อ และสอบเก็บคะแนน 5 ข้อ
> งาน R1-POLISH ส่งมอบเป็น local commit บน main การ push รอบนี้ต้องได้รับอนุญาตจากเจ้าของโครงการ (ดู [HANDOFF.md](HANDOFF.md))

---

## 📌 สารบัญ

1. [ข้อมูลและอัตลักษณ์ของโครงการ](#1-ข้อมูลและอัตลักษณ์ของโครงการ-project-identity)
2. [สรุปภาพรวมโครงการ](#2-สรุปภาพรวมโครงการ-project-summary-and-overview)
3. [วัตถุประสงค์การเรียนรู้](#3-วัตถุประสงค์การเรียนรู้-learning-objectives)
4. [ขอบเขตฟิสิกส์ สูตร และข้อจำกัด](#4-ขอบเขตฟิสิกส์-สูตร-และข้อจำกัด-physics-scope)
5. [ฟีเจอร์การเรียนรู้](#5-ฟีเจอร์การเรียนรู้-learning-features)
6. [สถาปัตยกรรมและโครงสร้างโปรเจกต์](#6-สถาปัตยกรรมและโครงสร้างโปรเจกต์-architecture-and-structure)
7. [การติดตั้งและการใช้งาน](#7-การติดตั้งและการใช้งาน-installation-and-usage)
8. [การทดสอบและการตรวจสอบความถูกต้อง](#8-การทดสอบและการตรวจสอบความถูกต้อง-validation-and-testing)
9. [การเข้าถึง ภาษา และความเป็นส่วนตัว](#9-การเข้าถึง-ภาษา-และความเป็นส่วนตัว-accessibility-locale-and-privacy)
10. [ที่มา การนำกลับมาใช้ และสิทธิ์การใช้งาน](#10-ที่มา-การนำกลับมาใช้-และสิทธิ์การใช้งาน-provenance-references-and-license)

---

# 1. ข้อมูลและอัตลักษณ์ของโครงการ (Project Identity)

| ข้อมูลหลัก (Field) | รายละเอียด (Value) |
| :--- | :--- |
| Repository profile | `learning-unit` |
| Standard version | `1.13.0` |
| Compliance status | `Conditionally compliant` (ประเมินตนเอง มีรายการ NOT RUN ใน [PROJECT_STATE.md](PROJECT_STATE.md#7-ผลการตรวจสอบ)) |
| Standard reference | [physics-learning-standard](.agents/skills/physics-learning-standard/SKILL.md) |
| Maintainer | Nopphorn Somboonchai |
| Project status | `R1-POLISH · LOCAL ONLY` |
| Package / version | `unit-20-nuclear-physics-20.1` / `0.1.0` |
| Target GitHub repository | ยังไม่ได้สร้าง (ชื่อที่วางแผนไว้ `Unit-20-Nuclear-Physics-20.1`) |
| Out of scope | หัวข้อ 20.2–20.5, Authentication, Admin, Firebase, backend และการเชื่อม Physics-Score-System |
| Target learners | นักเรียนระดับชั้นมัธยมศึกษาปีที่ 6 (Grade 12) |
| Course | ว33206 ฟิสิกส์ 6 (หลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พ.ศ. 2560 สสวท.) ภาคเรียนที่ 2 |
| Unit | บทที่ 20 ฟิสิกส์นิวเคลียร์ (Nuclear Physics) |
| School | โรงเรียนห้องสอนศึกษา ในพระอุปถัมภ์ฯ |
| Primary UI language | ภาษาไทย ควบคู่คำศัพท์และสัญลักษณ์ทางฟิสิกส์มาตรฐานสากล |
| Learner data handling | บทเรียน Simulations และฝึกทำโจทย์ไม่เก็บข้อมูลผู้เรียน ส่วน EXAM01 เก็บชื่อ ชั้น เลขที่ คำตอบ และคะแนนไว้ใน Local Storage ของเครื่องนั้นเท่านั้น (key ขึ้นต้นด้วย `u20_1_`) |

---

# 2. สรุปภาพรวมโครงการ (Project Summary and Overview)

เว็บไซต์การเรียนรู้ฟิสิกส์ภาษาไทยสำหรับหัวข้อ **20.1 เสถียรภาพของนิวเคลียส** สร้างจาก snapshot ของ Unit 19.3 โดยคง UI, design system, สถาปัตยกรรม และพฤติกรรมของทุกโหมดไว้ เปลี่ยนเฉพาะเนื้อหา โมดูลฟิสิกส์ Simulation และคลังโจทย์

| ส่วน | หัวข้อ |
| :--- | :--- |
| **PART A** | นิวเคลียสและสัญลักษณ์นิวเคลียร์ — นิวคลีออน, $^A_Z X$, ไอโซโทป, หน่วย u, ตาราง 20.1 และ 20.2 |
| **PART B** | 20.1.1 แรงนิวเคลียร์ — ความเป็นมา, สมบัติ, นิวเคลียสเสถียร, ความสัมพันธ์ N–Z, ความเข้าใจคลาดเคลื่อน 6 ข้อ |
| **PART C** | 20.1.2 พลังงานยึดเหนี่ยว — ดิวเทอรอน, ส่วนพร่องมวล, 931.494 MeV/u, ตัวอย่าง 20.1 และ 20.2, ความเข้าใจคลาดเคลื่อน 3 ข้อ |
| **PART D** | พลังงานยึดเหนี่ยวต่อนิวคลีออนกับเสถียรภาพ — $E/A$, ช่วงเลขมวล 55–70, ชวนคิด, ตัวอย่าง 20.3, คำถามตรวจสอบความเข้าใจ 5 ข้อ |

เนื้อหาอ้างอิงหนังสือเรียนและคู่มือครูของ สสวท. รวมข้อมูลมาตรฐานและหลักฐานประวัติวิทยาศาสตร์ ตรวจที่มาของแต่ละย่อหน้าได้ใน [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md)

---

# 3. วัตถุประสงค์การเรียนรู้ (Learning Objectives)

ตามจุดประสงค์การเรียนรู้ของ สสวท. สำหรับหัวข้อ 20.1 (หนังสือเรียน หน้า 112) ผู้เรียนสามารถ:

1. อธิบายธรรมชาติของแรงนิวเคลียร์ (PART B)
2. อธิบายความสัมพันธ์ระหว่างแรงนิวเคลียร์กับเสถียรภาพของนิวเคลียส (PART B)
3. อธิบายความสัมพันธ์ระหว่างพลังงานยึดเหนี่ยวกับส่วนพร่องมวล (PART C)
4. คำนวณพลังงานยึดเหนี่ยวและพลังงานยึดเหนี่ยวต่อนิวคลีออน (PART C และ PART D)
5. อธิบายความสัมพันธ์ระหว่างพลังงานยึดเหนี่ยวกับเสถียรภาพของนิวเคลียส (PART D)

---

# 4. ขอบเขตฟิสิกส์ สูตร และข้อจำกัด (Physics Scope)

## 4.1 ค่าคงที่ (เจ้าของโครงการอนุมัติ R1-D04 และ R1-D05)

| ค่าคงที่ | สัญลักษณ์ | ค่า |
| :--- | :--- | :--- |
| มวลโปรตอน | $m_p$ | $1.007276\ \text{u}$ |
| มวลนิวตรอน | $m_n$ | $1.008665\ \text{u}$ |
| มวลอิเล็กตรอน | $m_e$ | $0.000549\ \text{u}$ |
| มวลอะตอมของไฮโดรเจน-1 | $m_H$ | $1.007825\ \text{u}$ |
| พลังงานที่เทียบเท่ามวล 1 u | — | $931.494\ \text{MeV/u}$ |
| หน่วย u | $1\ \text{u}$ | $1.660539 \times 10^{-27}\ \text{kg}$ |
| อัตราเร็วแสง | $c$ | $2.998 \times 10^{8}\ \text{m/s}$ |
| ประจุมูลฐาน | $e$ | $1.602 \times 10^{-19}\ \text{C}$ |

ค่าคงตัวทั้งเว็บใช้ความละเอียดตาม R1-D05 จาก CODATA 2022 และ NIST

## 4.2 สมการหลัก

| สมการ | ความหมาย | เลขสมการในหนังสือเรียน |
| :--- | :--- | :--- |
| $\Delta m = [Zm_p + (A-Z)m_n + Zm_e] - m_x$ | ส่วนพร่องมวลจากมวลขององค์ประกอบอะตอม | 20.2a |
| $\Delta m = [Zm_H + (A-Z)m_n] - m_x$ | ส่วนพร่องมวลจากมวลอะตอมของไฮโดรเจน | 20.2b |
| $E = (\Delta m)c^2$ | พลังงานยึดเหนี่ยว หน่วย J ($\Delta m$ หน่วย kg) | 20.1a |
| $E = (\Delta m)(931.494\ \text{MeV/u})$ | พลังงานยึดเหนี่ยว หน่วย MeV ($\Delta m$ หน่วย u) | 20.1b |
| $E/A$ | พลังงานยึดเหนี่ยวต่อนิวคลีออน | 20.3a, 20.3b |

## 4.3 สมมติฐานและข้อจำกัด

- ใช้มวลอะตอมแทนมวลนิวเคลียสได้ เพราะมวลของอิเล็กตรอนหักล้างกัน
- ตัวสำรวจใช้มวลอะตอมจาก NIST ของนิวไคลด์ที่เลือกในบทนี้
- He-4 ใช้มวลอะตอม 4.002603 u และได้ 7.07 MeV/nucleon
- หนังสือเรียนไม่ได้จัด $Z = 20$ ไว้ในช่วงใด เว็บจึงแสดงเป็นเส้นแบ่ง
- กราฟใน SIM02 และ INFO01 สร้างจากตารางและมวลอะตอม ไม่ใช่การคัดลอกรูป 20.2 หรือ 20.4
- ค่า $E/A$ มากไม่ได้แปลว่านิวเคลียสเสถียรเสมอ

## 4.4 ฐานอ้างอิงทางวิชาการ

| แหล่ง | ส่วนที่ใช้ |
| :--- | :--- |
| หนังสือเรียนรายวิชาเพิ่มเติม ฟิสิกส์ ม.6 เล่ม 6 (สสวท.) | หน้า 112–130, 209 และ 213 |
| คู่มือครูรายวิชาเพิ่มเติม ฟิสิกส์ ม.6 เล่ม 6 (สสวท.) | หัวข้อ 20.1: ความเข้าใจคลาดเคลื่อน แนวคำตอบ ความรู้เพิ่มเติม และเฉลย |

จุดที่แหล่งข้อมูลไม่ตรงกันและค่าที่เลือกใช้ บันทึกไว้ใน [PROJECT_STATE.md](PROJECT_STATE.md#6-ความไม่สอดคล้องในแหล่งข้อมูล)

---

# 5. ฟีเจอร์การเรียนรู้ (Learning Features)

## 5.1 SIM01 — เครื่องคำนวณพลังงานยึดเหนี่ยว

เลือกนิวไคลด์และสมการ (20.2a หรือ 20.2b) แล้วดูการคำนวณทีละขั้น: มวลรวม → $\Delta m$ → $E$ → $E/A$ มีแผนภาพแท่งเทียบมวลรวมขององค์ประกอบกับมวลอะตอม กรณี ¹H แสดงคำอธิบายว่าไม่มีพลังงานยึดเหนี่ยว

โค้ด: `src/application/binding-energy-explorer.js`, `src/adapters/canvas/binding-energy-plotter.js`, `src/adapters/ui/binding-energy-explorer-ui.js`

## 5.2 SIM02 — สำรวจความสัมพันธ์ N–Z

กิจกรรมลองทำดูของหนังสือเรียนแบบโต้ตอบ แสดงไอโซโทปเสถียร 16 ชนิดจากตาราง 20.1 เปิด/ปิดเส้น $N = Z$ และขยายช่วง $Z < 20$ ได้ เลือกจุดด้วยเมาส์หรือคีย์บอร์ดเพื่อดู Z, N, N/Z และช่วงเสถียรภาพ

โค้ด: `src/application/neutron-proton-explorer.js`, `src/adapters/canvas/neutron-proton-plotter.js`, `src/adapters/ui/neutron-proton-explorer-ui.js`

## 5.3 INFO01 — อินโฟกราฟิกพลังงานยึดเหนี่ยวต่อนิวคลีออน

กราฟ $E/A$ กับเลขมวล 23 จุดที่คำนวณจากมวลอะตอมของ NIST เน้นช่วงเลขมวล 55–70 และเทียบ Fe-56 กับ U-238

โค้ด: `src/application/binding-curve-explorer.js`, `src/adapters/canvas/binding-curve-plotter.js`, `src/adapters/ui/binding-curve-ui.js`

## 5.4 PRA01 — ฝึกทำโจทย์

| หัวข้อ | รายละเอียด |
| :--- | :--- |
| โจทย์ | 20 ข้อ: แนวคิด 7 · การคำนวณ 8 · การประยุกต์ 5 |
| โหมดมาตรฐาน | ใช้โจทย์จากหนังสือเรียนและตัวเลขมาตรฐาน |
| โหมดสุ่มตัวเลข | กรอกเลขที่ 1–40 ระบบเลือกนิวไคลด์อื่นจาก `nuclide-data.js` แล้วคำนวณคำตอบใหม่จากสูตร ไม่สร้างมวลอะตอมหรือ $E/A$ ขึ้นเอง |
| การตรวจคำตอบ | ปรนัยต้องตรงตัวเลือก ข้อที่คำนวณจากมวลอะตอมยอมรับ ±1% ข้อคำนวณอื่น ±3% |
| หลังตอบ | แสดงผล คำตอบ คำอธิบาย และวิธีคิดพร้อมหน่วย |
| ข้อมูล | ไม่บันทึก |

## 5.5 EXAM01 — สอบเก็บคะแนน

| หัวข้อ | รายละเอียด |
| :--- | :--- |
| กติกา | 5 ข้อ (แนวคิด 3 + การคำนวณ 2) ข้อละ 2 คะแนน เต็ม 10 เวลา 15 นาที ผ่านเมื่อได้ 6 คะแนนขึ้นไป ไม่มีคะแนนบางส่วน |
| เวลา | เดินต่อแม้รีเฟรชหรือปิดหน้า หมดเวลาแล้วส่งอัตโนมัติ |
| การกู้คืน | เปิดใหม่แล้วทำต่อด้วยโจทย์และคำตอบเดิมได้ |
| ข้อมูลที่บันทึก | `u20_1_exam_active_session`, `u20_1_exam_latest_result` (เก็บเฉพาะผลล่าสุด ผู้เรียนลบได้) |
| ข้อจำกัด | ตรวจคะแนนในเบราว์เซอร์ จึงเหมาะกับการฝึกซ้อม |

---

# 6. สถาปัตยกรรมและโครงสร้างโปรเจกต์ (Architecture and Structure)

ทิศทางการพึ่งพา: `UI → Adapters → Application → Physics` โดย `src/physics/` ไม่มี DOM, Canvas, storage หรือ KaTeX

```text
.
├── index.html                  # หน้าเว็บเดียว: Home, Learn, Simulations, Practice, Exam
├── src/
│   ├── main.js                 # Composition root
│   ├── shared/                 # config.js (STORAGE_NAMESPACE = u20_1_), constants.js
│   ├── physics/                # nuclear-binding.js, nuclide-data.js, units.js
│   ├── application/            # explorer ของ SIM01/SIM02/INFO01, worked-examples, assessment, timed-assessment
│   ├── utils/                  # format.js, numeric-answer.js, seeded-random.js
│   └── adapters/               # ui/, canvas/, formula/ (KaTeX), storage/ (Local Storage)
├── assets/styles/              # main.css (Tailwind v4 source), animations.css, style.css (build output)
├── dist/bundle.js              # esbuild output
├── vendor/katex/               # KaTeX ออฟไลน์
├── tests/                      # Node tests, helpers/ และ e2e/
├── docs/                       # R1_IMPLEMENTATION_PLAN.md
├── .agents/skills/             # Physics Learning Standard v1.13.0 (ไม่แก้ไข)
├── CONTENT_TRACEABILITY.md     # ที่มาของเนื้อหาทุกย่อหน้า
├── PROJECT_STATE.md            # การตัดสินใจ inventory ผลทดสอบ ความเสี่ยง
└── HANDOFF.md                  # วิธีตรวจรับและขั้นตอนถัดไป
```

---

# 7. การติดตั้งและการใช้งาน (Installation and Usage)

ใช้ HTML5, JavaScript (ES Modules), Tailwind CSS v4, Canvas 2D/SVG, KaTeX ออฟไลน์ และ esbuild ไม่มี dependency ใหม่เมื่อเทียบกับ Unit 19.3

```bash
npm ci               # ติดตั้ง dependency ตาม package-lock.json
npm run build        # สร้าง assets/styles/style.css และ dist/bundle.js
npm test             # Node tests 8 ไฟล์ (225 checks)
npm run test:e2e     # E2E บน Chromium 6 ไฟล์ (80 tests) ต้องไม่มีโปรแกรมอื่นใช้พอร์ต 8080
npm run serve        # เปิดเว็บที่ http://localhost:8080
```

> [!NOTE]
> Tailwind อ่านไฟล์เอกสารและไฟล์ทดสอบด้วย จึงต้อง `npm run build` ใหม่หลังแก้ไฟล์ใด ๆ ก่อน commit
> ทุก asset ใช้ path สัมพัทธ์ จึงเผยแพร่บน GitHub Pages ใต้ sub-path ได้โดยไม่ต้อง build บนเซิร์ฟเวอร์

---

# 8. การทดสอบและการตรวจสอบความถูกต้อง (Validation and Testing)

```bash
npm run build && npm test && npm run test:e2e
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .agents/skills/physics-learning-standard/scripts/validate-repository.ps1 -Target .
```

| ชุดทดสอบ | ขอบเขต | Checks |
| :--- | :--- | ---: |
| [`tests/physics.test.js`](tests/physics.test.js) | ค่าอ้างอิงทุกแถวในแผน §7, ขอบเขตของ `stabilityRegion`, การปฏิเสธ input ที่ไม่ถูกต้อง | 28 |
| [`tests/nuclide-data.test.js`](tests/nuclide-data.test.js) | ตาราง 20.1 ครบ 16 แถว, ที่มาของทุกรายการ, ไม่มีนิวไคลด์ที่แหล่งข้อมูลไม่ให้มวล | 8 |
| [`tests/utils.test.js`](tests/utils.test.js) | การจัดรูปแบบตัวเลขและเลขนัยสำคัญ | 17 |
| [`tests/storage.test.js`](tests/storage.test.js) | ใช้ prefix `u20_1_` เท่านั้น ไม่แตะข้อมูลของหน่วยอื่น | 12 |
| [`tests/explorer.test.js`](tests/explorer.test.js) | การคำนวณและการเลือกจุดของ SIM01, SIM02, INFO01 | 24 |
| [`tests/assessment.test.js`](tests/assessment.test.js) | คลังโจทย์ 7/8/5, โหมดสุ่ม, การตรวจคำตอบ, EXAM01 และ schema | 71 |
| [`tests/integration.test.js`](tests/integration.test.js) | ชั้นสถาปัตยกรรม, ไม่มีเศษของ 19.3, ตัวเลขบนหน้าเว็บตรงกับโมดูลฟิสิกส์ | 59 |
| [`tests/r1-polish.test.js`](tests/r1-polish.test.js) | ชุดข้อมูลมาตรฐาน เกณฑ์รายข้อ และคำตอบตรงทุกหลัก | 5 |
| [`tests/e2e/`](tests/e2e) | smoke, scroll-regions, SIM01, SIM02, INFO01, practice-assessment ที่ 320/390/768/1280 px | 80 |

ผลการรันและรายการที่ NOT RUN อยู่ใน [PROJECT_STATE.md](PROJECT_STATE.md#7-ผลการตรวจสอบ)

---

# 9. การเข้าถึง ภาษา และความเป็นส่วนตัว (Accessibility, Locale and Privacy)

| ด้าน | แนวทางในระบบ |
| :--- | :--- |
| ภาษา | UTF-8, `<html lang="th">`, มีศัพท์ภาษาอังกฤษกำกับ |
| โครงสร้าง | skip link, `<main>`, หัวข้อรับ focus เมื่อเปลี่ยนส่วน |
| แท็บบทเรียน | `role="tablist/tab/tabpanel"` พร้อม `aria-selected` และ `aria-controls` |
| ตารางและสูตร | `<caption>`, `<th scope>`, KaTeX (MathML + HTML) |
| Canvas | `role="img"` + `aria-label` และมีค่าเดียวกันเป็นข้อความ SIM02 และ INFO01 มีตารางข้อมูลด้วย |
| สี | ไม่ใช้สีอย่างเดียว มีรูปร่าง ข้อความ หรือไอคอนกำกับ |
| พื้นที่เลื่อนแนวนอน | โฟกัสและเลื่อนด้วยคีย์บอร์ดได้ ทั้งหน้าไม่ล้นที่ 320 px |
| การเคลื่อนไหว | รองรับ `prefers-reduced-motion` |
| ความเป็นส่วนตัว | ข้อมูลผู้เรียนอยู่ในเครื่องเท่านั้น โหลดจากภายนอกเฉพาะฟอนต์ (Google Fonts) และไอคอน (Font Awesome) |
| ข้อจำกัดที่ทราบ | แท็บบทเรียนไม่รองรับปุ่มลูกศร เมนูมือถือไม่ปิดด้วย Escape และปุ่มนำทางบางปุ่มเตี้ยกว่า 44 px ทั้งหมดคงไว้ตาม Unit 19.3 (ขนาดปุ่ม: R1-D02) |

---

# 10. ที่มา การนำกลับมาใช้ และสิทธิ์การใช้งาน (Provenance, References and License)

**ที่มาของโค้ด:** snapshot (`git archive`) ของ Unit 19.3 ที่ commit `a7ba94ce55805de34f007577f5413de69ca52b0c` (ผู้เขียนเดียวกัน สัญญาอนุญาต MIT) โดยไม่นำประวัติ Git มาด้วย รายการไฟล์ที่คงไว้ ปรับ ลบ และสร้างใหม่อยู่ใน [PROJECT_STATE.md](PROJECT_STATE.md#4-inventory-keep--remove--adapt--new)

**เอกสารอ้างอิง**

- สสวท., *หนังสือเรียนรายวิชาเพิ่มเติม ฟิสิกส์ ชั้นมัธยมศึกษาปีที่ 6 เล่ม 6*, บทที่ 20
- สสวท., *คู่มือครูรายวิชาเพิ่มเติม ฟิสิกส์ ชั้นมัธยมศึกษาปีที่ 6 เล่ม 6*, บทที่ 20
- [Physics Learning Standard v1.13.0](.agents/skills/physics-learning-standard/SKILL.md)

repo นี้ไม่มีไฟล์หนังสือเรียนหรือคู่มือครู และภาพประกอบทั้งหมดวาดขึ้นใหม่

**สิทธิ์การใช้งาน:** [MIT License](LICENSE) — ใช้เพื่อการศึกษา พัฒนาต่อยอด และเผยแพร่ได้
