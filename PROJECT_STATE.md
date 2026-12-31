# PROJECT_STATE — Unit 20.1 เสถียรภาพของนิวเคลียส

**สถานะ:** `R1-POLISH · LOCAL ONLY` · **วันที่:** 2026-12-16 · **แผน:** [docs/R1_IMPLEMENTATION_PLAN.md](docs/R1_IMPLEMENTATION_PLAN.md)

## 1. ขอบเขตของ R1

R1 สร้าง repo ของหัวข้อ 20.1 ครบทั้งบทเรียน Simulations แบบฝึกหัด และข้อสอบ รอบ R1-POLISH ปรับชุดข้อมูล เนื้อหา และเกณฑ์ตรวจคำตอบ โดยได้รับอนุญาตให้สร้าง local commit

## 2. ที่มาของโค้ดและสถานะ Git

| รายการ | ค่า |
| :-- | :-- |
| ต้นแบบ | Unit 19.3 @ `a7ba94ce55805de34f007577f5413de69ca52b0c` (working tree สะอาด) |
| วิธีนำเข้า | `git archive` → โฟลเดอร์ใหม่ → `git init -b main` |
| ฐานของ R1-POLISH | main @ 4450788 จาก origin/main |
| Dependency | เท่ากับ 19.3 ทุกตัว |

ไม่พบโฟลเดอร์ 19.3 ในเครื่อง จึง clone จาก GitHub ไว้ในโฟลเดอร์ชั่วคราวนอก repo และใช้แบบอ่านอย่างเดียว

## 3. Decision Register

| ID | ผลการตัดสิน | การนำไปใช้ |
| :-: | :-- | :-- |
| D-01 | R1 มีเฉพาะหัวข้อ 20.1 | ไม่มีเนื้อหาเต็มของ 20.2–20.5 |
| D-02 | ใช้เฉพาะคู่มือครูและหนังสือเรียน ไม่ใช้ค่าจากรูป | [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md) |
| D-03 | e = 1.602 × 10⁻¹⁹ C · โจทย์ที่กำหนดค่าคงที่เองให้ใช้ค่าของโจทย์ | `src/shared/constants.js` |
| D-03b | 931.5 MeV/u · 1 u = 1.66 × 10⁻²⁷ kg · c = 3.00 × 10⁸ m/s · มวล p, n, e, H | `src/shared/constants.js` |
| D-05 | 4 แท็บ PART A–D | `index.html` |
| D-07 | PRA01 20 ข้อ (7/8/5) · EXAM01 5 ข้อ 15 นาที 10 คะแนน ผ่านที่ 6 ความคลาดเคลื่อน ±3% | `assessment-bank.js`, `config.js` |
| D-08 | ข้อความที่ผูกกับเวลาต้องระบุแหล่ง | ตาราง 20.1 ระบุ IUPAC และเลขหน้า |
| D-09 | ความรู้เพิ่มเติมใช้ได้โดยติดป้าย "เสริม" | 4 กล่องใน PART B |
| D-10 | baseline คือ 19.3 `a7ba94c` | ข้อ 2 |
| **R1-D01** | K-39 ใช้ Δm = 0.358265 u → 333.72 MeV → 8.56 MeV/nucleon เพราะคู่มือลืมบวกมวลอิเล็กตรอน 19 ตัว (เดิมบันทึกเป็น D-11 ซึ่งซ้ำกับเลขในแผนแม่) | ข้อ 6 แถว I-04 |
| **R1-D02** | ปุ่มและหัวข้อพับที่เตี้ยกว่า 44 px คงไว้เหมือน 19.3 เจ้าของโครงการทดสอบบน iPhone 16 แล้วใช้งานปกติ | ข้อ 8 แถว R-03 |
| **R1-D03** | ยอมรับข้อความที่ผู้พัฒนาเขียนเอง โดยต้องผ่าน CLS-03 ก่อน | ข้อ 11 · [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md) ข้อ 8 |
| **R1-D04** | เมื่อข้อมูลสอนขัดกับข้อเท็จจริง ใช้ข้อมูลมาตรฐานและระบุที่มา แทน D-02 ในจุดที่แก้และแทนหลักการใช้ค่าคงตัวตามโจทย์ของ D-03 | NIST/CODATA, FRIB, OSTI |
| **R1-D05** | ใช้ค่าคงตัวและมวลชุดเดียวตาม D1–D3 รวมมวล N-14 14.003074 u ที่เจ้าของโครงการอนุมัติเพิ่ม | constants.js และ nuclide-data.js |
| **O-01** | คำนวณ He-4 จาก 4.002603 u ได้ E/A 7.07 MeV/nucleon ใน PART D, INFO01 และ N6 | I-10 |
| **O-02** | พลังงานที่ปล่อยเมื่อรวมตัวเท่ากับพลังงานที่ต้องให้เพื่อแยกนิวคลีออน | PART C และ Q-C4 |
| **O-03** | ใช้ T-03 สำหรับการค้นพบไอโซโทปของนีออนและดิวเทอเรียม | PART A |
| **O-04** | ใช้ T-04 อธิบายว่า E/A บอกแนวโน้ม ส่วนการสลายขึ้นกับผลต่างมวล | PART D ข้อ 5 และ Q-A2 |
| **O-05** | เน้นข้อยกเว้นไฮโดรเจน-1 ด้วยตัวหนา | PART C |
| **O-06** | ±1% สำหรับข้อที่ให้มวลอะตอมมาคำนวณ ±3% สำหรับข้อคำนวณอื่น รองรับ 0 และแสดงช่วงตามเกณฑ์รายข้อหลังส่งคำตอบ | PRA01 และ EXAM01 |

กติกา assessment อื่นใช้ของ 19.3 P03 ทุกข้อ

## 4. Inventory (KEEP / REMOVE / ADAPT / NEW)

นับโดยเทียบทุกไฟล์กับ blob ใน commit ต้นแบบแบบ byte ต่อ byte (log: `.evidence/r1/m6-inventory.log`)

| กลุ่ม | จำนวน | ไฟล์ |
| :-- | --: | :-- |
| KEEP | 148 | `vendor/katex/**`, `.agents/**`, `LICENSE`, `.nojekyll`, `e2e.config.ts`, `assessment-view.js`, `practice-ui.js`, `timed-assessment-ui.js`, `practice-session.js`, `numeric-answer.js`, `seeded-random.js`, `harness.js`, `static-server.mjs` และไฟล์อื่นที่ไม่อยู่ในกลุ่มด้านล่าง |
| REMOVE | 18 | ดูตารางถัดไป |
| ADAPT | 35 | ดูตารางถัดไป |
| NEW | 19 | ดูตารางถัดไป |

**REMOVE** — ไม่มีไฟล์ใดใน import graph ของ 20.1 ใช้

| ส่วน | ไฟล์ |
| :-- | :-- |
| `src/physics/` | `davisson-germer.js`, `de-broglie.js`, `double-slit.js`, `photon.js` |
| `src/application/` | `davisson-germer-explorer.js`, `de-broglie-explorer.js`, `double-slit-explorer.js` |
| `src/adapters/canvas/` | `davisson-germer-plotter.js`, `de-broglie-plotter.js`, `double-slit-plotter.js` |
| `src/adapters/ui/` | `davisson-germer-ui.js`, `de-broglie-explorer-ui.js`, `double-slit-explorer-ui.js` |
| `tests/` | `davisson-germer.test.js`, `double-slit.test.js`, `e2e/davisson-germer-infographic.e2e.ts`, `e2e/de-broglie-explorer.e2e.ts`, `e2e/double-slit-explorer.e2e.ts` |

**ADAPT**

| ระดับการแก้ | ไฟล์ |
| :-- | :-- |
| เนื้อหาและพฤติกรรมของหัวข้อ | `index.html`, `src/main.js`, `assessment-bank.js`, `worked-examples.js`, `worked-examples-ui.js`, `constants.js`, `units.js`, `config.js` |
| ชื่อหน่วย ข้อความ หรือ comment | `timed-assessment.js`, `assessment-rules.js`, `format.js`, `tab-navigator.js`, `scroll-regions.js`, `canvas-renderer.js`, `katex-adapter.js`, `local-storage.js`, `main.css`, `animations.css`, `package.json`, `package-lock.json`, `.gitignore` (รอบปิดงาน: กันไฟล์ต้นฉบับหนังสือ) |
| ไฟล์ที่ build สร้าง | `dist/bundle.js`, `assets/styles/style.css` |
| Test | `physics`, `utils`, `storage`, `explorer`, `assessment`, `integration` และ E2E `smoke`, `scroll-regions`, `practice-assessment` |
| เอกสาร | `README.md`, `PROJECT_STATE.md`, `HANDOFF.md` |

**NEW**

| ส่วน | ไฟล์ |
| :-- | :-- |
| `src/physics/` | `nuclear-binding.js`, `nuclide-data.js` |
| `src/application/` | `binding-energy-explorer.js`, `neutron-proton-explorer.js`, `binding-curve-explorer.js`, `nuclide-format.js` |
| `src/adapters/` | `canvas/binding-energy-plotter.js`, `canvas/neutron-proton-plotter.js`, `canvas/binding-curve-plotter.js`, `ui/binding-energy-explorer-ui.js`, `ui/neutron-proton-explorer-ui.js`, `ui/binding-curve-ui.js`, `ui/nuclide-picker.js` |
| `tests/` | `nuclide-data.test.js`, `e2e/binding-energy-explorer.e2e.ts`, `e2e/neutron-proton-explorer.e2e.ts`, `e2e/binding-curve-infographic.e2e.ts` |
| เอกสาร | `CONTENT_TRACEABILITY.md`, `docs/R1_IMPLEMENTATION_PLAN.md` |

## 5. Mapping ของคลังโจทย์

| หมวด | ข้อ |
| :-- | :-- |
| แนวคิด 7 | C1 สมบัติของแรงนิวเคลียร์ · C2 N > Z เมื่อ Z > 20 · C3 Z > 83 · C4 ความหมายของ Δm · C5 E รวมกับเสถียรภาพ · C6 อ่านสัญลักษณ์นิวเคลียร์ · C7 ชวนคิด Fe กับ Na |
| การคำนวณ 8 | N1 C-12 · N2 Cl-35 · N3 Fe-56 · N4 U-238 · N5 Ca-40 · N6 He-4 · N7 Li-7 · N8 Ni-60 |
| การประยุกต์ 5 | A1 แกมมากับดิวเทอรอน · A2 U-238 กับ Ca-40 · A3 C-12 หน่วยจูล · A4 ช่วงเลขมวล 55–70 · A5 K-39 กับ Cd-114 |

ข้อคำนวณในโหมดสุ่มเลือกนิวไคลด์อื่นจาก `nuclide-data.js` และใช้มวลที่แหล่งข้อมูลพิมพ์ไว้ จึงไม่มีมวลหรือ E/A ที่สร้างขึ้นเอง

## 6. ความไม่สอดคล้องในแหล่งข้อมูล

| ID | สิ่งที่พบ | ค่าที่ใช้ |
| :-- | :-- | :-- |
| I-01 (M1) | คู่มือเขียน 1 eV = 1.66 × 10⁻¹⁹ J | 1.602 × 10⁻¹⁹ J ตาม R1-D05 |
| I-02 (M3-R1) | คู่มือเฉลยแบบฝึกหัด 20.1 ข้อ 2 พิมพ์ "10.367209 u" | 0.367209 u |
| I-03 | มวล U-238 มีสองค่า: 238.050787 u (หน้า 128) และ 238.050788 u (หน้า 130) | ใช้ 238.050788 u ค่าเดียว |
| I-04 | คู่มือเฉลย K-39 ได้ Δm = 0.347834 u เพราะไม่ได้รวมมวลอิเล็กตรอน 19 ตัว (19 × 0.000549 = 0.010431 u) ส่วนข้อ Li-7 และ Cd-114 ในเฉลยชุดเดียวกันรวมไว้ | 0.358269 u ตาม R1-D05 |
| I-05 | คู่มือเฉลย Ni-60 พิมพ์ "28(1.044129 u)" และ 0.0005498 u แต่คำตอบสุดท้ายถูกต้อง | ใช้มวล NIST 59.930786 u คำนวณ E = 526.85 MeV เมื่อย้อนคำนวณจากพลังงานที่ปัดแล้วใน N8 ได้ 59.930783 u |
| I-06 | คู่มือตอบช่วงเลขมวล 56–72 แล้วชี้แจงว่าค่าจริงคือ 55–70 | 55–70 ตามหนังสือเรียน |
| I-07 | คู่มือ Cd-114 พิมพ์ 972.606635 และ 972.6061635 | 972.60 MeV (แสดง 2 ตำแหน่ง) |
| I-08 | 1 u ในหนังสือเรียนเป็น 1.660540 และ 1.66 × 10⁻²⁷ kg ในตัวอย่าง 20.1 | ใช้ 1.660539 × 10⁻²⁷ kg ตาม R1-D05 |
| I-09 | หน้า 115 ใช้ "ไม่ขึ้นกับประจุและมวล" แต่สรุปท้ายบทใช้ "ประจุและชนิดของนิวคลีออน" | ข้อความหน้า 115 |
| **I-10 (รอบปิดงาน)** | แบบฝึกหัด 20.1 ข้อ 4 และคู่มือให้ E/A ของ He-4 = 6.82 MeV/nucleon แต่มวล He-4 ในหนังสือเรียน (4.002602 u หน้า 173 · 4.002603 u หน้า 175, 216 · 4.002604 u หน้า 216) คำนวณได้ 7.07 MeV/nucleon | ใช้ 7.07 MeV/nucleon จากมวล 4.002603 u ตาม O-01 |
| **I-11 (รอบปิดงาน)** | คู่มือเฉลย E/A ของแบบฝึกหัด 20.1 ข้อ 1, 2 และ 5 เขียนหน่วยเป็น "เมกะอิเล็กตรอนโวลต์" ตกคำว่า "ต่อนิวคลีออน" | MeV/nucleon |
| **I-12 (รอบปิดงาน)** | คู่มือให้ E/A ของไนโตรเจน 7.47 แต่มวล N-14 ในหนังสือเรียน (14.003074 u หน้า 175) คำนวณได้ 7.476 | เจ้าของโครงการอนุมัติ 7.48 MeV/nucleon จากมวล NIST 14.003074 u |

**ที่มาของค่า 6.82 MeV/nucleon (I-10)** เมื่อนำมวลรวมของโปรตอนเปลือยและนิวตรอนไปลบมวลอะตอม He-4 โดยตกมวลอิเล็กตรอน 2 ตัว จะได้ Δm = 0.029279 u เมื่อรวมมวลอิเล็กตรอนครบจะได้ Δm = 0.030377 u และ E/A = 7.07 MeV/nucleon

แผน §7 เขียนว่าค่าอ้างอิงทั้งหมดตรงกับเฉลยในคู่มือ ซึ่งไม่จริงสำหรับ K-39 (I-04)

## 7. ผลการตรวจสอบ

ผลของรอบพัฒนา R1 ก่อนรอบปิดงาน (ผลล่าสุดอยู่ในข้อ 11) Log อยู่ใน `.evidence/r1/` (git-ignored)

| รายการ | ผล | Log |
| :-- | :-- | :-- |
| Build สองครั้งได้ไฟล์เหมือนกันทุก byte | PASS | `m6-build.log` |
| `npm test` 7 ไฟล์ 217 checks | PASS | `m6-unit.log` |
| `npm run test:e2e` 6 ไฟล์ 79 tests (Chromium) | PASS | `m6-e2e.log` |
| ค่าอ้างอิงในแผน §7 ครบ 33 ค่า | PASS | `m6-oracle-table.log` |
| Browser QA: 320/390/768/1280 px, sub-path, console, 404, บล็อกโฮสต์ภายนอก, คีย์บอร์ด | PASS WITH NOTES (R-03, R-04) | `m6-browser-qa.log` |
| Validator จาก `scripts/` ตามที่กำหนด | FAIL 2 ข้อจากที่ตั้งไฟล์ของ skill (R-02) | `m6-validator.log` |
| Validator ชุดเดียวกันจาก `references/scripts/` | PASS | `m6-validator.log` |
| Firefox, Safari/WebKit, อุปกรณ์จริง, screen reader, เครื่องมือ a11y อัตโนมัติ, GitHub Pages จริง | NOT RUN | — |

ค่า E/A ของ U-238 (แบบฝึกหัด 20.1 ข้อ 1) ที่โมดูลคำนวณได้คือ 7.5702066 ส่วนคู่มือพิมพ์ 7.570206 เพราะคู่มือปัด E ก่อนหาร ต่างกันไม่ถึง 1 หน่วยในหลักสุดท้าย

## 8. ความเสี่ยงและเรื่องที่เลื่อนไว้

| ID | เรื่อง | สถานะ |
| :-- | :-- | :-- |
| R-01 | เนื้อหาที่ผู้พัฒนาเขียนเชื่อมเอง | ปิดแล้ว: ยอมรับตาม R1-D03 หลังผ่าน CLS-03 |
| R-02 | สคริปต์ validator ใน `scripts/` หาไฟล์มาตรฐานที่ root ของ skill แต่ไฟล์อยู่ใน `references/` | เหมือน 19.3 ไม่ได้แก้ เพราะเป็นไฟล์ KEEP |
| R-03 | ปุ่มนำทางและหัวข้อพับบางจุดเตี้ยกว่า 44 px | **Deferred (cross-unit)** ตาม R1-D02: ขยายพื้นที่แตะเป็น 44 px พร้อมกันทุก unit ในงานแยก |
| R-04 | ไม่มี favicon เบราว์เซอร์อาจขอ `/favicon.ico` แล้วได้ 404 | เหมือน 19.3 |
| R-05 | ฟอนต์และไอคอนโหลดจาก CDN เมื่อออฟไลน์ไอคอนจะไม่แสดง แต่สูตรแสดงครบ | เหมือน 19.3 |
| R-06 | แท็บบทเรียนไม่รองรับปุ่มลูกศร เมนูมือถือไม่ปิดด้วย Escape | เหมือน 19.3 |
| R-07 | คะแนนสอบตรวจในเบราว์เซอร์ | เหมือน 19.3 เหมาะกับการฝึกซ้อม |
| R-08 | ชื่อบทบนจอ 320 px ยาว 3 บรรทัด | ไม่ล้นจอ |

## 9. สิ่งที่ต่างจากแผน

1. ใช้ 19.3 จาก GitHub clone เพราะไม่มีในเครื่อง
2. E2E ของ 19.3 ก่อนเริ่มงานได้ 82/82 แผนระบุ 79
3. K-39 หยุดถามเจ้าของโครงการตาม Stop Condition 4 แล้วทำต่อตาม R1-D01
4. ข้อ N8 (Ni-60) ปรับคำถามสุดท้าย เพราะเกณฑ์ ±3% จะยอมรับคำตอบ 60 ซึ่งเป็นแค่เลขมวล
5. SIM02 มีปุ่มขยายช่วง Z < 20 เพิ่ม เพราะจุดช่วงนี้อยู่ชิดกันในกราฟเต็ม
6. INFO01 มีตารางข้อมูลเพิ่ม เพื่อการเข้าถึง
7. แผน §5 ให้คงไฟล์ shell หลายไฟล์ แต่ 20.1 ต้องแก้ชื่อหน่วย, namespace หรือ comment ในบางไฟล์ (ดู ADAPT)

## 10. ขั้นตอนถัดไป

ส่งมอบรอบ R1-POLISH ตาม [HANDOFF.md](HANDOFF.md) การ push ต้องได้รับอนุญาตจากเจ้าของโครงการ

## 11. Closure (2026-12-15)

ส่วนนี้บันทึกผลรอบก่อน R1-POLISH ค่าที่ใช้ในปัจจุบันอ้างอิงข้อ 12

Log และตารางผลอยู่ใน `.evidence/r1/closure/` (git-ignored)

### ผล recheck

สคริปต์ `recheck.mjs` คำนวณใหม่ด้วยเศษส่วนจำนวนเต็มและไม่ import โค้ดจาก `src/` ครอบคลุมข้อความและตารางบนหน้าเว็บ ตัวอย่างทุกขั้น SIM01, SIM02, INFO01, โจทย์มาตรฐาน 20 ข้อ และโหมดสุ่มกับ EXAM01 ของเลขที่ 1–40 (เลขที่ละ 60 ชุด พบนิวไคลด์ที่สุ่มได้ครบทุกตัว)

| รายการ | ผล |
| :-- | :-- |
| ค่าบนเว็บหลังแก้ | ตรงทุกค่า (`03-recheck-table.md`) |
| ค่าที่พิมพ์ในแหล่งข้อมูล 45 ค่า | ไม่ตรง 6 ค่า (I-02, I-04 สามค่า, I-07, I-10) · ต่างเพราะปัด 2 ค่า |

### สิ่งที่ผิดบนเว็บและแก้แล้ว

| ID | ที่ผิด | แก้เป็น | Test |
| :-- | :-- | :-- | :-- |
| W-01 | "ค่าที่ยอมรับ (±3%)" ของคำตอบที่เกิน 1000 ปัดเหลือ 3 หลัก เช่น N4 แสดง 1750 – 1860 MeV แต่ระบบรับ 1748 – 1856 (พบใน N4 และ N2 ของ Ba-138) | แสดงครบทุกหลักหน้าจุดทศนิยม | `assessment.test.js` |
| W-02 | ข้อความที่มาของฮีเลียม-4 ใน INFO01 | ปรับให้ใช้มวลอะตอมมาตรฐานตาม O-01 | tests/r1-polish.test.js |
| W-03 | รายการอ้างอิงท้ายบทเรียนขาดหน้า 209 ซึ่งเป็นที่มาของโจทย์ C1, C4 และ C5 | "หน้า 209 และ 213" | — |

### ประเด็นที่ยกมารอบ R1-POLISH

เจ้าของโครงการตัดสิน O-01 ถึง O-06 แล้ว ดู Decision Register ข้อ 3

### ผลการตรวจสอบสุดท้าย

| รายการ | ผล | Log |
| :-- | :-- | :-- |
| Build สองครั้งได้ไฟล์เหมือนกันทุก byte | PASS | `06-build.log` |
| `npm test` 7 ไฟล์ 219 checks (เดิม 217) | PASS | `06-unit.log` |
| `npm run test:e2e` 6 ไฟล์ 79 tests (เดิม 79) | PASS | `06-e2e.log` |
| ไฟล์ KEEP ที่ถูกแก้ | ต่างเฉพาะ comment และข้อความ ยกเว้น `worked-examples-ui.js` ที่ตัดกราฟ λ ของ 19.3 ออก | `04-keep-diff.md` |

สำเนาหนังสือเรียนที่พบที่ root ของ repo ย้ายไปไว้ใน `.evidence/r1/closure/moved-from-root/` และเพิ่ม `PhysicsBook*` ใน `.gitignore`

## 12. R1-POLISH

ใช้ข้อมูล [NIST CODATA 2022](https://physics.nist.gov/cuu/pdf/all.pdf) และ [NIST Atomic Weights and Isotopic Compositions](https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=ascii) ค่าในเว็บคำนวณจากชุด R1-D05 ส่วนค่าตามคู่มือใช้เทียบในรายงาน recheck

โจทย์สอบที่เริ่มด้วยข้อมูลชุดเดิมเป็น session รุ่น 1 ระบบจะแจ้งให้เริ่มชุดใหม่เพื่อให้โจทย์และเกณฑ์ตรงกัน ผลสอบเดิมยังอ่านได้จาก Local Storage

หลักฐานรอบนี้อยู่ใน .evidence/r1/polish/ ซึ่ง Git ไม่ติดตาม

| การตรวจสอบ | ผล |
| :-- | :-- |
| Build สองครั้ง | ไฟล์ bundle และ CSS ตรงกันทุกไบต์ |
| Node | ผ่าน 224 checks จากเดิม 219 รวมทดสอบใหม่ 5 ข้อ ซึ่งจับปัญหาก่อนแก้ได้ครบ |
| Chromium E2E | ผ่าน 79 tests ใน 6 ไฟล์ |
| Recheck อิสระ | ตรงกัน 285,785 การเปรียบเทียบ รวม PRA01 สุ่มและ EXAM01 อย่างละ 2,400 ชุด สำหรับเลขที่ 1–40 |

## 13. แก้การอ่านเลขยกกำลังในช่องตอบ (2026-12-31)

`10³` ที่ไม่มีตัวเลขนำหน้าเคยถูกอ่านเป็น 103 และ `10^3` ถูกแจ้งว่าอ่านไม่ได้ แก้ `src/utils/numeric-answer.js` ให้อ่านทั้งสองแบบเป็น 1000 ตัวยกที่ไม่ได้อยู่บนฐาน 10 เช่น `5²` จะแจ้งว่าอ่านไม่ได้ เพิ่ม test 1 ข้อ รวม `npm test` 225 checks จากเดิม 224 และ E2E 79 tests ผ่านทั้งหมด (Chromium)
