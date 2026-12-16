# R1 IMPLEMENTATION PLAN — Unit 20.1 เสถียรภาพของนิวเคลียส

> **Repository:** `Unit-20-Nuclear-Physics-20.1` · **Namespace:** `u20_1_` · **Profile:** `learning-unit` (Physics Learning Standard v1.13.0)
> **ระดับงาน:** IMPLEMENTATION ทั้ง repo (P01→P04) **ทำในการรันยาวครั้งเดียว** · **ไม่รวม** Commit, Remote, Push, Merge และ Deploy
> **สถานะ:** Owner อนุมัติ "Approve & proceed" แล้ว (2026-12-15) · Owner จะตรวจรับงานหลังจบการรัน
> **เอกสารแม่:** `claude/CH20_CONTENT_ANALYSIS_AND_REPO_PLAN.md` (v2)

---

## 1. Objective
สร้างเว็บแอปการเรียนรู้หัวข้อ 20.1 เสถียรภาพของนิวเคลียส ให้ **UI, Design System, Architecture และพฤติกรรมทุกโหมดเหมือน Unit-19-Physics-Atom-19.3 (commit `a7ba94c`) ทุกประการ** โดยเปลี่ยนเฉพาะเนื้อหา โมดูลฟิสิกส์ Simulation และคลังโจทย์ และใช้เนื้อหาที่ **ไม่เกินคู่มือครูกับหนังสือเรียน สสวท. บทที่ 20**

## 2. Current State
- **Fact:** ยังไม่มี repo ของบทที่ 20
- **Fact:** 19.3 อยู่ที่ `a7ba94c` สถานะ P04 READY · `npm test` 315/0 · E2E 79/79 · ตัวอย่าง UI ทุกโหมดใช้งานได้
- **Fact:** แหล่งเนื้อหามี 2 ไฟล์
  - คู่มือครู: `Physics-KruTing-Hub/PhysicsBook6.md` @ `c7a7b57` (บทที่ 20 อยู่ราวบรรทัด 3803–9633, OCR)
  - หนังสือเรียน: `PhysicsBook6_Unit_20.md` (2,805 บรรทัด, หน้า 111–219, Markdown + LaTeX) — **Owner จะบอก path ให้**

## 3. Owner Decisions ที่มีผลกับ R1
| ID | ผลการตัดสิน |
| :-: | :--- |
| D-01 | R1 = หัวข้อ 20.1 เพียงหัวข้อเดียว |
| D-02 | ใช้เนื้อหาได้ **เฉพาะ** คู่มือครู + หนังสือเรียนบทที่ 20 · **ห้ามใช้ค่าที่อยู่ในรูปภาพ** (รูป 20.2, 20.4 มีแต่คำบรรยาย ไม่มีตัวเลข) |
| D-03 | ระบบใช้ e = 1.602 × 10⁻¹⁹ C (1 MeV = 1.602 × 10⁻¹³ J) · **โจทย์ใดกำหนดค่าคงที่มาเอง ให้ใช้ค่าของโจทย์นั้น** (เช่น แบบฝึกหัด 20.1 กำหนด 1 eV = 1.6 × 10⁻¹⁹ J) |
| D-03b | 931.5 MeV/u · 1 u = 1.66 × 10⁻²⁷ kg · c = 3.00 × 10⁸ m/s · mₚ = 1.007276 u · mₙ = 1.008665 u · mₑ = 0.000549 u · m_H = 1.007825 u (ตาราง 20.3 และตัวอย่าง 20.3) |
| D-05 | PART 4 แท็บ (A–D) |
| D-07 | EXAM01: 5 ข้อ (3 แนวคิด + 2 คำนวณ) / 10 คะแนน / 15 นาที / ผ่านที่ 6 คะแนน / ±3% · PRA01: 20 ข้อ (แนวคิด 7 / คำนวณ 8 / ประยุกต์ 5) — ค่าเดียวกับ `config.js` ของ 19.3 |
| D-08 | ข้อความที่ผูกกับเวลาหรือเป็นค่าตามกฎระเบียบ ให้ระบุแหล่งที่มา |
| D-09 | กล่อง "ความรู้เพิ่มเติม" และ "ความรู้เพิ่มเติมสำหรับครู" ใช้ได้ โดยติดป้าย "เสริม" |
| D-10 | baseline มาจาก 19.3 `a7ba94c` |
| 19.3-P03 | กติกา assessment ที่อนุมัติแล้วยังใช้ต่อ: ให้คะแนนแบบ all-or-nothing ข้อละ 2 คะแนน · หน่วยกำหนดตายตัวต่อข้อ (ผู้เรียนพิมพ์เฉพาะตัวเลข) · เก็บผลล่าสุดเท่านั้นและผู้เรียนลบได้ · บันทึกตาม `assessment-session.schema.json` · ไม่ล็อกการ refresh หรือการสลับแท็บ · คิดคะแนนฝั่ง client |

## 4. Scope
### In Scope
1. **Isolation:** snapshot ของ 19.3 @ `a7ba94c` ด้วย `git archive` ไปไว้ในโฟลเดอร์พี่น้องใหม่ แล้ว `git init -b main` (ไม่มีประวัติ ไม่มี remote)
2. **Identity:** ชื่อ package, `APP_CONFIG`, `STORAGE_NAMESPACE = 'u20_1_'`, `<title>`, header, hero, footer, README
3. **Cleanup:** ลบโมดูล ทดสอบ และ markup ของ 19.3 ที่ไม่ใช้ (de Broglie, double-slit, Davisson–Germer, photon) **โดยตัดสินจาก import graph**
4. **เนื้อหา:** PART A–D, ตัวอย่าง 20.1–20.3 และ Misconceptions
5. **Physics domain:** binding energy และข้อมูลนิวไคลด์ (§7)
6. **Simulations:** SIM01, SIM02, INFO01
7. **Assessment:** PRA01 และ EXAM01
8. **Tests:** Node + E2E ตาม §10
9. **เอกสาร:** README, PROJECT_STATE, HANDOFF และ `CONTENT_TRACEABILITY.md`
10. **QA:** build, validator, a11y, responsive และความพร้อมสำหรับ GitHub Pages (ตรวจในเครื่องเท่านั้น)

### Out of Scope (ห้ามทำ)
- Commit, การสร้าง/ตั้งค่า remote, push, merge, deploy, force-push, reset หรือ rewrite ประวัติ
- แก้ไข 19.3, Physics-KruTing-Hub, physics-learning-standard หรือ repo อื่น
- Dependency ใหม่ทุกชนิด (รวม devDependency) · เปลี่ยน framework · redesign
- เนื้อหาของ 20.2–20.5 นอกเหนือจากประโยคเชื่อมโยงสั้น ๆ ที่หนังสือเรียนเขียนไว้เอง
- คัดลอกไฟล์คู่มือครูหรือหนังสือเรียนเข้าไปใน repo (ให้อ้างเลขหน้าแทน)
- Firebase, Auth, Admin, Physics-Score-System, backend

## 5. Technical Approach
**Clone + Controlled Cleanup & Adaptation** (วิธีเดียวกับที่ 19.3 สร้างจาก 19.2) · คงไว้ตามเดิมทั้งหมด: `index.html` shell, `assets/styles/*`, `vendor/katex/**`, `.agents/skills/**`, `src/adapters/{canvas/canvas-renderer,formula,storage,ui/{tab-navigator,scroll-regions,assessment-view,practice-ui,timed-assessment-ui,worked-examples-ui}}.js`, `src/application/{assessment-rules,practice-session,timed-assessment}.js`, `src/utils/*`, `tests/helpers/harness.js`, `tests/e2e/static-server.mjs`, `e2e.config.ts`, `LICENSE`, `.nojekyll`

ทิศทางการพึ่งพา: **UI → Adapters → Application → Physics** · ภายใน `src/physics/` ห้ามมี DOM, canvas, storage หรือ KaTeX

## 6. Content Specification (ทุกย่อหน้าต้องมีแถวอ้างอิงใน `CONTENT_TRACEABILITY.md`)

| PART | ชื่อแท็บ | เนื้อหา (หน้าหนังสือเรียน) |
| :-: | :--- | :--- |
| A | นิวเคลียสและสัญลักษณ์นิวเคลียร์ | นิวคลีออน (114) · ไอโซโทป (117) · สัญลักษณ์ ᴬ_Z X และ A = Z + N (117) · ตาราง 20.2 ชื่อไอโซโทปของไฮโดรเจน (120) · หน่วย u (116 หมายเหตุใต้ตาราง) · ตาราง 20.1 (116) แบบตาราง responsive |
| B | 20.1.1 แรงนิวเคลียร์ | ประวัติ: รัทเทอร์ฟอร์ด, แชดวิก, ยุกะวะ (114–115; กล่องเสริม) · สมบัติของแรงนิวเคลียร์ (115) · ~270 นิวเคลียสเสถียร (115) · กิจกรรมลองทำดู plot N–Z → ลิงก์ไป SIM02 (117) · ข้อสรุป 3 ช่วง: Z < 20, Z > 20, Z > 83 (118–119) · Misconceptions 20.1.1 จากคู่มือ · เสริมจากคู่มือ (ความรู้เพิ่มเติมสำหรับครู): แถบเสถียรภาพและรัศมีนิวเคลียส |
| C | 20.1.2 พลังงานยึดเหนี่ยว | อุปมาพลังงานไอออไนเซชัน 13.6 eV (119) · ดิวเทอรอนกับรังสีแกมมา 2.22 MeV (119) · มวลนิวเคลียส = มวลอะตอม − มวลอิเล็กตรอน (120) · ตาราง 20.3 · Δm ของดิวเทอรอน 0.002388 u (121) · ที่มาของ 931.5 MeV/u (121) · สมการ 20.1a, 20.1b, 20.2a, 20.2b (122–123) · **ตัวอย่าง 20.1** C-12 (123–124) · **ตัวอย่าง 20.2** Cl-35, Mn-55 (125) · Misconceptions 20.1.2 จากคู่มือ |
| D | พลังงานยึดเหนี่ยวต่อนิวคลีออนกับเสถียรภาพ | เหตุที่ E มากไม่ได้แปลว่าเสถียร (126) · E/A (126) · คำอธิบายกราฟรูป 20.4 → ลิงก์ไป INFO01 · ช่วง A 55–70 และ Ni-62 (127) · ชวนคิด Fe-56 vs Na-23 (127) · **ตัวอย่าง 20.3** Fe-56, U-238 ด้วยสมการ 20.2b (128–129) · ข้อสรุป (129) · คำถามตรวจสอบความเข้าใจ 20.1 (129) แบบ `<details>` พร้อมแนวคำตอบจากคู่มือ |

**หน้าแรก:** hero และการ์ด 4 ใบเหมือน 19.3 · "คำถามสำคัญ" ข้อ 1 และจุดประสงค์ 1–5 (หน้า 112)

**กติกาการเขียน:**
- ถอดความและจัดรูปให้เข้าใจง่ายได้ แต่ห้ามเติมข้อเท็จจริงใหม่
- ประโยคที่ผู้พัฒนาเขียนเชื่อมเองต้องไม่มีข้อเท็จจริงใหม่
- ตัวเลขทุกค่าบนหน้าเว็บต้องตรงกับหนังสือเรียน หรือคำนวณจาก physics module

## 7. Physics Domain
**`src/physics/nuclear-binding.js`** (pure, ทุกฟังก์ชันตรวจ input แล้ว throw `RangeError`/`TypeError` เมื่อค่าไม่ถูกต้อง)
- `neutronNumber(Z, A)` → A − Z (Z, A เป็นจำนวนเต็ม, 1 ≤ Z ≤ A)
- `massDefectFromConstituents(Z, A, atomicMassU, {mp, mn, me})` — สมการ 20.2a
- `massDefectFromHydrogen(Z, A, atomicMassU, {mH, mn})` — สมการ 20.2b
- `bindingEnergyMeV(massDefectU, uToMeV = 931.5)` — สมการ 20.1b
- `bindingEnergyJoules(massDefectU, {uToKg, c})` — สมการ 20.1a
- `bindingEnergyPerNucleon(E, A)`
- `massDefectFromBindingEnergy(E_MeV)` และ `massDefectFromBindingEnergyPerNucleon(EperA, A)` — แบบฝึกหัดข้อ 4, ปัญหาท้ายบทข้อ 3
- `atomicMassFromBindingEnergy(Z, A, E_MeV, consts)` — ปัญหาท้ายบทข้อ 2
- `stabilityRegion(Z)` → `'light'` (Z < 20) · `'medium'` (20 < Z ≤ 83) · `'unstable'` (Z > 83) · Z = 20 → `'boundary'` (หนังสือเรียนไม่ได้จัดค่า Z = 20 ไว้ จึงแสดงเป็นเส้นแบ่ง)

**`src/physics/nuclide-data.js`** — `Object.freeze` ของ
- ตาราง 20.1 ทั้ง 16 แถว (ชื่อไทย, สัญลักษณ์, Z, A, มวลอะตอม, ร้อยละในธรรมชาติ, `source: 'หนังสือเรียน หน้า 116'`)
- นิวไคลด์จากตัวอย่าง/แบบฝึกหัด/ปัญหา: Fe-56 55.934935 · U-238 238.050787 (ตัวอย่าง 20.3) และ 238.050788 (แบบฝึกหัด 20.1 ข้อ 1) · Ca-40 39.962591 · Li-7 7.016005 · K-39 38.963710 · Cd-114 113.903361 — แต่ละค่ามี `source`
- **ห้ามเพิ่มนิวไคลด์ที่ไม่มีมวลอะตอมอยู่ในแหล่งข้อมูล** (เช่น Ni-62, Na-23, Li-6 ซึ่งมีแค่ชื่อในข้อความหรือในรูป)

**`src/shared/constants.js`** — ปรับเป็นชุดค่าตาม D-03 และ D-03b พร้อม provenance comment · ลบค่าคงที่เฉพาะ 19.3 ที่ไม่มีผู้ใช้

### Test Oracles (คำนวณซ้ำแล้ว ตรงกับเฉลยในหนังสือเรียนและคู่มือ)

> หมายเหตุรอบ R1-POLISH ค่าที่ใช้ในเว็บและการทดสอบปัจจุบันใช้ R1-D05 ใน PROJECT_STATE.md แทนค่าในตารางแผนเดิมด้านล่าง

| กรณี | ค่าที่คาดหวัง |
| :--- | :--- |
| ดิวเทอรอน (H-2) | Δm 0.002388 u · E 2.22 MeV |
| ตัวอย่าง 20.1 C-12 | Δm 0.098940 u · E 92.16 MeV · 1.48 × 10⁻¹¹ J (ใช้ 1.66 × 10⁻²⁷ kg และ 3 × 10⁸ m/s) |
| ตัวอย่าง 20.2 Cl-35 / Mn-55 | Δm 0.320142 u → 298.2 MeV / Δm 0.517527 u → 482.1 MeV |
| ตัวอย่าง 20.3 Fe-56 / U-238 (สมการ 20.2b) | Δm 0.528465 u → 8.79 MeV/nucleon / Δm 1.934203 u → 7.57 MeV/nucleon |
| แบบฝึกหัด 20.1 ข้อ 1 U-238 (238.050788 u) | Δm 1.934202 u · E 1801.709 MeV · E/A 7.570206 MeV/nucleon |
| แบบฝึกหัด 20.1 ข้อ 2 Ca-40 | Δm 0.367209 u · E 342.0552 MeV · E/A 8.551380 MeV/nucleon |
| แบบฝึกหัด 20.1 ข้อ 4 He-4 (6.82 MeV/nucleon) | Δm ≈ 0.029 u (0.029286 u) |
| แบบฝึกหัด 20.1 ข้อ 5 / ปัญหาข้อ 1ก Li-7 | Δm 0.042130 u · E 39.244 MeV · E/A 5.606 MeV/nucleon |
| ปัญหาข้อ 1ข K-39 / 1ค Cd-114 | Δm 0.358265 u → 333.72 MeV → 8.56 MeV/nucleon / Δm 1.044129 u → 972.61 MeV → 8.53 MeV/nucleon |
| ปัญหาข้อ 2 Ni-60 (E = 526.80 MeV) | มวลอะตอม 59.930841 u |
| ปัญหาข้อ 3 Mg-24 (8.26 MeV/nucleon) | Δm 0.213 u |
| H-1 (ขอบเขต) | Δm = 0 → E = 0 (SIM01 ต้องแสดงข้อความอธิบาย) |

**ความไม่สอดคล้องที่ต้องบันทึกใน PROJECT_STATE (ใช้ค่าที่ถูกต้อง):**
- **M1** คู่มือเขียน 1 eV = 1.66 × 10⁻¹⁹ J → ใช้ 1.6 × 10⁻¹⁹ J ตามหนังสือเรียนในโจทย์แบบฝึกหัด และใช้ 1.602 × 10⁻¹⁹ J ในระบบ
- **M3-R1** คู่มือ (เฉลยแบบฝึกหัด 20.1 ข้อ 2) พิมพ์ "10.367209 u" → ใช้ 0.367209 u
- **มวล U-238 สองค่า** (238.050787 กับ 238.050788) → คงไว้ทั้งสองค่าตามแหล่งที่มาของแต่ละโจทย์

## 8. Simulations (ใช้ markup และ CSS ของการ์ดใน 19.3 ทุกจุด: canvas พร้อม `role="img"` + `aria-label`, ปุ่มควบคุม min 44 px, กล่อง "อ่านภาพนี้อย่างไร")
| ID | ชื่อ | พฤติกรรม |
| :-: | :--- | :--- |
| SIM01 | เครื่องคำนวณพลังงานยึดเหนี่ยว | เลือกนิวไคลด์จาก `nuclide-data` → เลือกสมการ 20.2a หรือ 20.2b → แสดงทีละขั้นด้วย KaTeX: มวลรวมองค์ประกอบ → Δm (u และ kg) → E (MeV และ J) → E/A · แผนภาพแท่ง "มวลรวมนิวคลีออน vs มวลอะตอม" บน canvas · ปุ่มรีเซ็ต · กรณี H-1 แสดงคำอธิบาย |
| SIM02 | สำรวจความสัมพันธ์ N–Z | กิจกรรมลองทำดูแบบ interactive: plot 16 จุดจากตาราง 20.1 (แกนนอน Z, แกนตั้ง N) · เส้น N = Z (สลับเปิด/ปิดได้) · เส้นแบ่ง Z = 20 และ Z = 83 · เลือกจุดด้วยเมาส์หรือคีย์บอร์ด → แสดงชื่อ, N, Z, N/Z และช่วงตาม `stabilityRegion` · มีตารางข้อมูลเดียวกันสำหรับผู้ใช้ screen reader · ข้อสรุปตามหน้า 118–119 |
| INFO01 | อินโฟกราฟิกพลังงานยึดเหนี่ยวต่อนิวคลีออน | กราฟ E/A–A จากค่าที่ **คำนวณ** ของนิวไคลด์ใน `nuclide-data` (+ He-4 จากค่า 6.82 ที่โจทย์กำหนด โดยใช้สัญลักษณ์จุดต่างจากจุดคำนวณ) · แถบเน้น A 55–70 · คำอธิบาย "Ni-62 มีค่าสูงสุด" เป็นข้อความเท่านั้น (ไม่มีจุด เพราะไม่มีข้อมูลมวล) · แสดงช่วง Fe-56 vs U-238 · คำอธิบายใต้ภาพว่า "กราฟนี้สร้างจากข้อมูลในหนังสือเรียน ไม่ใช่รูป 20.4" |

## 9. Assessment
**PRA01 — 20 ข้อ** (ร่างที่เสนอ ผู้พัฒนาปรับได้ภายในขอบเขตเนื้อหา แต่ต้องบันทึก mapping ไว้)
- **แนวคิด 7:** สมบัติของแรงนิวเคลียร์ · เหตุที่ N > Z เมื่อ Z > 20 · เหตุที่ Z > 83 ไม่เสถียร · ความหมายของ Δm · E หรือ E/A บอกเสถียรภาพ · อ่านสัญลักษณ์นิวเคลียร์แล้วหา N · ชวนคิด Fe vs Na
- **คำนวณ 8:** C-12 → E · Cl-35/Mn-55 → E · Fe-56 → E/A (20.2b) · U-238 (แบบฝึกหัดข้อ 1) · Ca-40 (แบบฝึกหัดข้อ 2) · He-4 Δm จาก E/A · Li-7 E/A · Ni-60 มวลอะตอมจาก E
- **ประยุกต์ 5:** พลังงานแกมมาต่ำสุดที่ทำให้ดิวเทอรอนแยกตัว · เปรียบเทียบเสถียรภาพ U-238 กับ Ca-40 (แบบฝึกหัดข้อ 3) · E เป็นจูลด้วย E = (Δm)c² · อ่านช่วงเลขมวล 55–70 · เปรียบเทียบ K-39 กับ Cd-114

**Random Mode:** seed จากเลขที่ (ใช้ `seeded-random.js` เดิม)
- ข้อคำนวณสุ่มโดย **เลือกนิวไคลด์อื่นจาก `nuclide-data`** ไม่ใช่สุ่มตัวเลขมวลขึ้นมาเอง
- **ห้ามสร้างมวลอะตอมหรือค่า E/A ปลอมให้นิวไคลด์จริง**
- ข้อแบบย้อนกลับ (เช่น หา Δm จาก E/A) ให้ใช้ E/A ที่คำนวณได้ของนิวไคลด์ในตาราง
- ค่าที่สุ่มได้ต้องไม่ซ้ำคำตอบของข้อในโหมดมาตรฐาน

**EXAM01:**
- 3 ข้อแนวคิด (ปรนัย) + 2 ข้อคำนวณ (เติมตัวเลข, ±3%) สุ่มจากคลังโจทย์
- 15 นาที / 10 คะแนน / ผ่านที่ 6 คะแนน
- key ใน localStorage: `u20_1_exam_latest_result`, `u20_1_exam_active_session`, `u20_1_user_prefs`
- กติกาการกู้คืน การหมดเวลา และ schema เหมือน 19.3 ทุกประการ

## 10. Test Plan
| ชุด | สิ่งที่ต้องพิสูจน์ |
| :--- | :--- |
| `tests/physics.test.js` | Oracle ทุกแถวใน §7 (ความคลาดเคลื่อน: Δm ±1 × 10⁻⁶ u · E ±0.01 MeV หรือตามจำนวนตำแหน่งที่หนังสือเรียนปัด) · input ไม่ถูกต้องต้อง throw · `stabilityRegion` ที่ขอบเขต 19/20/21/83/84 |
| `tests/nuclide-data.test.js` (ใหม่) | 16 แถวตรงตาราง 20.1 ทุกค่า · Z ≤ A · ทุกรายการมี `source` · ข้อมูลเป็น frozen |
| `tests/explorer.test.js` | application logic ของ SIM01, SIM02, INFO01 (ผลลัพธ์ทีละขั้น, การเลือกจุด, ชุดจุดของกราฟ) |
| `tests/assessment.test.js` | เป็น deterministic ตาม seed · 20 ข้อแบ่งเป็น 7/8/5 · โหมดสุ่มไม่สร้างนิวไคลด์ใหม่และไม่ซ้ำคำตอบมาตรฐาน · exam ได้ 3+2 · คิดคะแนนถูกต้อง · record ตรง schema |
| `tests/storage.test.js` | ใช้ prefix `u20_1_` เท่านั้น · ไม่ยุ่งกับ key `u19_*` |
| `tests/integration.test.js` | layering/purity · **ไม่มีเศษของ 19.3** (`de Broglie`, `Davisson`, `double-slit`, `u19_3_`) ใน `src/` และ `index.html` · ตัวเลขทุกค่าบนหน้าเว็บสอดคล้องกับ physics module |
| E2E (ปรับจาก 6 suite ของ 19.3) | smoke · scroll-regions · SIM01 · SIM02 · INFO01 · practice-assessment — ที่ 320/390/768/1280 px |
| QA | `npm run build` (deterministic) · validator `validate-repository.ps1` (ถ้ารัน PowerShell ไม่ได้ ให้บันทึก NOT RUN พร้อมเหตุผล) · keyboard/focus · ไม่มี console error · ไม่มี horizontal overflow · KaTeX ทำงานได้แบบออฟไลน์ · ทดสอบ sub-path แบบ Pages แล้วไม่มี 404 · บันทึกขนาดไฟล์ raw ของ `dist/bundle.js` และ `style.css` |

## 11. Milestones ภายในการรันครั้งเดียว (ต้องผ่าน self-gate ก่อนไปขั้นถัดไป)
| M | งาน | Self-gate |
| :-: | :--- | :--- |
| M0 | Preflight: ยืนยันว่า 19.3 = `a7ba94c` และ working tree สะอาด · มีไฟล์แหล่งเนื้อหาทั้งสอง · โฟลเดอร์ปลายทางยังไม่มีอยู่ | ถ้าไม่ผ่าน → STOP |
| M1 | Snapshot และ `git init` · identity/config · cleanup ตาม import graph · ทำตาราง KEEP/REMOVE/ADAPT/NEW | build PASS · test ที่เหลืออยู่ PASS |
| M2 | Physics domain + data + constants + unit tests | oracle ทั้งหมด PASS |
| M3 | PART A–D + ตัวอย่าง + traceability | build PASS · smoke E2E PASS |
| M4 | SIM01, SIM02, INFO01 + tests | test PASS |
| M5 | PRA01, EXAM01 + tests | test PASS |
| M6 | QA ครบ (§10) + README, PROJECT_STATE, HANDOFF + รายงานสุดท้าย | ทุก gate มีผลเป็น PASS / PASS WITH NOTES / NOT RUN (พร้อมเหตุผล) |

หลักฐาน (log และ screenshot) เก็บใน `.evidence/r1/` ซึ่งต้องอยู่ใน `.gitignore`

## 12. Constraints
- Zero New Dependencies · ใช้คำสั่ง npm script เดิมเท่านั้น
- ภาษาไทยบน UI · ชื่อในโค้ดเป็นภาษาอังกฤษ · หน่วย SI และ MeV ตาม Units-and-Notation
- Accessibility ไม่ต่ำกว่า 19.3
- ไม่ refactor ส่วนที่คงไว้ (KEEP) · ไม่แก้ CSS design tokens
- Bundle: บันทึกขนาดไว้ ไม่ต้อง optimise (19.3 ไม่ได้กำหนด budget ไว้)

## 13. Acceptance Criteria (ใช้ตรวจรับงาน)
1. ทั้ง 5 โหมดมี layout, component, interaction และ responsive behaviour เหมือน 19.3 โดยต่างกันเฉพาะเนื้อหา
2. เนื้อหาทุกย่อหน้าและตัวเลขทุกค่าย้อนกลับไปหาหน้าหนังสือเรียนหรือคู่มือได้ ผ่าน `CONTENT_TRACEABILITY.md`
3. Oracle ทุกข้อใน §7 PASS
4. ทุก test suite PASS และ build เป็น deterministic
5. ไม่มีเศษของ 19.3 ในโค้ดที่รันได้ · ใช้ namespace `u20_1_` เท่านั้น
6. ไม่มี dependency ใหม่ · ไม่มี commit · ไม่มี remote
7. README, PROJECT_STATE และ HANDOFF ครบ และบันทึก M1, M3-R1 และ Decision Register

## 14. Risk & Rollback
| ความเสี่ยง | การควบคุม |
| :--- | :--- |
| เนื้อหาเกินแหล่งข้อมูล | traceability + กฎใน §6 |
| ค่าจากรูปภาพเล็ดลอดเข้ามา | §7 ห้ามเพิ่มนิวไคลด์ที่ไม่มีข้อมูล |
| ลบไฟล์ผิด | ตัดสินจาก import graph + build/test หลัง M1 |
| การรันยาวแล้วหลงทาง | self-gate ทุก milestone + เงื่อนไข STOP |

**Rollback:** งานทั้งหมดอยู่ในโฟลเดอร์ใหม่ที่ยังไม่มี commit · ลบโฟลเดอร์ทิ้งแล้วเริ่มใหม่จาก 19.3 `a7ba94c` ได้ทันที · ไม่มีผลกระทบกับ repo อื่น

## 15. Definition of Done
Acceptance Criteria ข้อ 1–7 ผ่าน และรายงานสุดท้ายส่งถึง Owner ด้วยสถานะ **`R1 IMPLEMENTED — PENDING OWNER REVIEW`**

## 16. Owner Approval Gates
| Gate | เมื่อใด |
| :--- | :--- |
| G1 | ตรวจรับงาน (Owner และ Technical Advisor) |
| G2 | อนุมัติ initial local commit |
| G3 | สร้าง/ตั้งค่า remote และ push |
| G4 | เปิด GitHub Pages / deploy |
| G5 | เพิ่มลิงก์ใน Physics-KruTing-Hub (งานแยก) |
