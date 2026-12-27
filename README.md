<div align="center">

# 🔧 AppServ Control Center

**Desktop Application สำหรับจัดการ Apache และ MySQL บน Windows**

จัดการ Windows Services และแก้ไขไฟล์ Config ได้จากหน้าจอเดียว  
พัฒนาด้วย **React + Electron**

![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Electron](https://img.shields.io/badge/Desktop-Electron-47848F?style=for-the-badge&logo=electron&logoColor=white)
![License](https://img.shields.io/badge/Runtime-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

</div>

---

## 📌 สารบัญ

- [✨ ความสามารถหลัก](#-ความสามารถหลัก)
- [📥 1. การติดตั้งสำหรับผู้ใช้งานทั่วไป](#-1-การติดตั้งสำหรับผู้ใช้งานทั่วไป)
- [🧰 2. เตรียมเครื่องสำหรับนักพัฒนา](#-2-เตรียมเครื่องสำหรับนักพัฒนา)
- [🚀 3. ติดตั้ง Dependencies และทดลองรัน](#-3-ติดตั้ง-dependencies-และทดลองรัน)
- [📦 4. Build เป็น Windows Installer](#-4-build-เป็น-windows-installer)
- [🖥️ 5. วิธีใช้งานโปรแกรม](#️-5-วิธีใช้งานโปรแกรม)
- [🛡️ 6. การเปลี่ยน Port และความปลอดภัย](#️-6-การเปลี่ยน-port-และความปลอดภัย)
- [🧪 7. การทดสอบ](#-7-การทดสอบ)
- [🛠️ 8. การแก้ไขปัญหา](#️-8-การแก้ไขปัญหา)
- [📁 9. โครงสร้างโปรเจกต์](#-9-โครงสร้างโปรเจกต์)
- [ℹ️ 10. รายละเอียดและข้อจำกัด](#️-10-รายละเอียดและข้อจำกัด)

---

## ✨ ความสามารถหลัก

| ฟังก์ชัน | รายละเอียด |
|---|---|
| 📊 Dashboard | แสดงสถานะ Apache และ MySQL แบบอัปเดตทุก 2 วินาที |
| ▶️ Start / Stop | สั่งเริ่มและหยุด Windows Services ได้จริง |
| 🔌 Port Manager | เปลี่ยนและ Reset Port ของ Apache / MySQL |
| 📂 Config Picker | เลือก `httpd.conf` และ `my.ini` ผ่านหน้าต่าง Windows |
| 💾 Backup | สำรองไฟล์ Config ก่อนแก้ไขทุกครั้ง |
| 🎨 Themes | เลือกธีม Dark Red, Light และ Midnight |
| 🔠 Font Size | ปรับขนาดตัวอักษรได้ตั้งแต่ 16–22px |
| 🌐 Quick Launch | เปิด GitHub Project, Localhost และ phpMyAdmin |
| ⚙️ Settings | ตั้งค่า Service Name และ Config Path |

> [!IMPORTANT]
> โปรแกรมนี้ออกแบบมาสำหรับ **Windows 10/11 แบบ 64-bit** และต้องมี AppServ พร้อม Apache และ MySQL ติดตั้งอยู่บนเครื่องก่อนใช้งาน

---

## 📥 1. การติดตั้งสำหรับผู้ใช้งานทั่วไป

ผู้ใช้งานทั่วไปติดตั้งจากไฟล์ `.exe` ได้ทันที **ไม่จำเป็นต้องติดตั้ง Node.js หรือ npm** เพราะตัวติดตั้งรวม Electron Runtime มาให้แล้ว

### ขั้นตอนการติดตั้ง

1. เตรียมไฟล์ `AppServ Control Center Setup 1.2.0.exe`
2. ดับเบิลคลิกไฟล์ติดตั้ง
3. เมื่อ Windows แสดงหน้าต่าง User Account Control (UAC) ให้กด **Yes**
4. ดำเนินการติดตั้งตามขั้นตอนบนหน้าจอ
5. เมื่อติดตั้งเสร็จ ให้เปิด AppServ Control Center
6. หากมีหน้าต่าง UAC แสดงขึ้นอีกครั้ง ให้กด **Yes** เพื่ออนุญาตสิทธิ์ Administrator

### ข้อมูลที่ควรทราบ

- ติดตั้งสำหรับผู้ใช้ Windows ทุกบัญชี (All Users)
- ตำแหน่งติดตั้งถูกกำหนดโดยตัวติดตั้ง ไม่สามารถเปลี่ยนได้
- ต้องใช้ Windows 10/11 64-bit
- เครื่องต้องติดตั้ง AppServ, Apache และ MySQL ไว้แล้ว
- ผู้ใช้งานปลายทางไม่ต้องติดตั้ง Node.js, npm หรือเปิด Browser แยกเพื่อรันตัวโปรแกรม

---

## 🧰 2. เตรียมเครื่องสำหรับนักพัฒนา

หากต้องการแก้ไข Source Code หรือสร้างไฟล์ติดตั้งใหม่ ให้เตรียมเครื่องตามข้อกำหนดต่อไปนี้

### ข้อกำหนดของระบบ

| รายการ | ข้อกำหนด |
|---|---|
| Operating System | Windows 10 / Windows 11 64-bit |
| Node.js | 20.19+ หรือ 22.12+ |
| npm | ติดตั้งมาพร้อม Node.js |
| Internet | จำเป็นสำหรับดาวน์โหลด Dependencies ครั้งแรก |

### ขั้นตอนเตรียมเครื่อง

1. ดาวน์โหลดและติดตั้ง [Node.js LTS](https://nodejs.org/)
2. แตกไฟล์ ZIP ของโปรเจกต์ไปยังโฟลเดอร์ที่ต้องการ
3. เปิด Command Prompt หรือ PowerShell ภายในโฟลเดอร์โปรเจกต์
4. ตรวจสอบเวอร์ชัน Node.js และ npm

```bash
node -v
npm -v
```

---

## 🚀 3. ติดตั้ง Dependencies และทดลองรัน

เปิด Terminal ในโฟลเดอร์หลักของโปรเจกต์ แล้วทำตามลำดับต่อไปนี้

**ขั้นตอนที่ 1 — ติดตั้ง Dependencies**

```bash
npm install
```

**ขั้นตอนที่ 2 — เปิดโปรแกรมในโหมด Development**

```bash
npm run dev
```

**ขั้นตอนที่ 3 — ทดลองควบคุม Services**

หากต้องการทดลอง Start / Stop Services หรือแก้ไขไฟล์ Config ให้เปิด Command Prompt แบบ **Run as administrator** หรือใช้ไฟล์ `run_as_admin.bat` ซึ่งเตรียมไว้สำหรับโหมด Development

---

## 📦 4. Build เป็น Windows Installer

เมื่อแก้ไข Source Code เรียบร้อยแล้ว สามารถสร้างไฟล์ติดตั้ง Windows ได้ 2 วิธี

### วิธีที่ 1 — ใช้ไฟล์ Batch

ดับเบิลคลิกไฟล์

```text
build_windows.bat
```

### วิธีที่ 2 — ใช้คำสั่งใน Terminal

```bash
npm install
npm run dist
```

เมื่อ Build สำเร็จ ไฟล์ติดตั้งจะอยู่ในโฟลเดอร์ `release/`

ตัวอย่างชื่อไฟล์:

```text
AppServ Control Center Setup 1.2.0.exe
```

> [!NOTE]
> Installer และโปรแกรมที่ติดตั้งจะร้องขอสิทธิ์ Administrator ผ่าน Windows UAC และตั้งค่าให้ติดตั้งสำหรับผู้ใช้ทุกบัญชี (All Users)

---

## 🖥️ 5. วิธีใช้งานโปรแกรม

### 5.1 📊 Dashboard

หน้า Dashboard ใช้ตรวจสอบและควบคุมสถานะ Apache และ MySQL

- แสดงสถานะ `Running`, `Stopped`, `Starting`, `Stopping` และ `Unknown` จาก Windows Services จริง
- อัปเดตสถานะทุก 2 วินาทีผ่าน `sc.exe query`
- เมื่อ Service หยุด ปุ่มจะแสดง `Start Service`
- เมื่อ Service ทำงาน ปุ่มจะแสดง `Stop Service`
- สั่ง Start / Stop ได้ผ่าน `sc.exe start` และ `sc.exe stop`
- อ่าน Port ปัจจุบันจากไฟล์ Config จริง
- ช่อง Port อยู่ทางขวาของชื่อบริการ กด Enter เพื่อบันทึก
- เปลี่ยน Port ได้เฉพาะเมื่อ Service อยู่ในสถานะ `Stopped`
- ปุ่ม Reset แยกการทำงานของแต่ละบริการ โดย Apache กลับเป็น `80` และ MySQL กลับเป็น `3306`

### 5.2 🎨 Settings

หน้า Settings ใช้ปรับแต่งหน้าตาโปรแกรมและข้อมูลบริการ

- เลือกธีมได้ 3 แบบ: **Dark Red**, **Light** และ **Midnight**
- ปรับขนาดตัวอักษรได้ตั้งแต่ **16–22px** โดยมีผลทันทีทั่วทั้งแอป
- แก้ไข Service Name ของ Apache และ MySQL
- เปลี่ยน Config Path โดยกด **Browse**
- กด **Save Settings** เพื่อบันทึกการตั้งค่า
- เมื่อเปลี่ยน Config Path โปรแกรมจะใช้ไฟล์ใหม่ในการเปลี่ยน Port ครั้งถัดไป
- Settings จัดเก็บเป็นไฟล์ JSON ภายใน `userData` ของ Electron ใน `%APPDATA%`

### 5.3 📂 เลือกไฟล์ Config

1. เปิดหน้า **Settings**
2. กด **Browse** ข้างช่อง Apache หรือ MySQL
3. เลือกไฟล์ที่ต้องการ
   - Apache: `httpd.conf`
   - MySQL: `my.ini`
4. กด **Save Settings**

โปรแกรมใช้ Native File Picker ของ Windows จึงไม่จำเป็นต้องพิมพ์ Path ด้วยตนเอง

### 5.4 🌐 Quick Launch

หน้า Quick Launch มีทางลัด 3 รายการ

| ปุ่ม | URL / การทำงาน |
|---|---|
| GitHub Project | เปิดหน้าโปรเจกต์บน GitHub |
| Localhost | `http://localhost/` |
| phpMyAdmin | `http://localhost/phpMyAdmin/` |

ลิงก์จะเปิดผ่าน Browser เริ่มต้นของ Windows หาก Apache ยังไม่ทำงาน หน้า Localhost และ phpMyAdmin จะยังไม่สามารถเปิดใช้งานได้จนกว่าจะ Start Apache

---

## 🛡️ 6. การเปลี่ยน Port และความปลอดภัย

โปรแกรมตรวจสอบข้อมูลก่อนแก้ไขไฟล์ Config เพื่อลดความเสี่ยงจากการเปลี่ยนค่าผิดพลาด

- ต้องตรวจพบว่า Service อยู่ในสถานะ `Stopped` ก่อนจึงจะแก้ไข Port ได้
- Port ต้องเป็นจำนวนเต็มตั้งแต่ `1–65535`
- Apache และ MySQL ห้ามใช้ Port ซ้ำกัน
- Apache แก้เฉพาะ `Listen` ที่ Port ตรงกับค่าปัจจุบันที่บันทึกไว้ใน Settings และอัปเดต `ServerName localhost` หากมี
- MySQL แก้เฉพาะ `port=` ภายในส่วน `[mysqld]` ของ `my.ini`
- หากไม่พบรายการที่ต้องแก้ไข หรือพบรายการกำกวม โปรแกรมจะหยุดและแจ้งข้อผิดพลาดแทนการคาดเดา
- หากพบ `port=` มากกว่าหนึ่งรายการในส่วน `[mysqld]` โปรแกรมจะปฏิเสธการแก้ไข
- สำรองไฟล์ต้นฉบับเป็น `.bak` ก่อนเขียนไฟล์
- หากมีไฟล์สำรองชื่อเดิมอยู่แล้ว จะสร้างชื่อไฟล์สำรองพร้อม timestamp เพื่อไม่เขียนทับไฟล์เก่า
- ใช้ไฟล์ชั่วคราวก่อนแทนที่ไฟล์ Config จริง
- การกด Save Settings จะไม่เปลี่ยนค่า Port โดยตรง ต้องเปลี่ยนผ่านหน้าจอควบคุม Port เท่านั้น

---

## 🧪 7. การทดสอบ

โปรเจกต์มีชุดทดสอบ Node.js สำหรับตรวจสอบการแก้ไข directive ของ Apache และ MySQL รวมถึงการปฏิเสธไฟล์ Config ที่มีข้อมูลกำกวม

รันคำสั่งต่อไปนี้ใน Terminal:

```bash
npm test
```

---

## 🛠️ 8. การแก้ไขปัญหา (Troubleshooting)

<details>
<summary><strong>โปรแกรมแจ้งว่าต้องใช้ Administrator</strong></summary>

ปิดโปรแกรมแล้วเปิดใหม่ จากนั้นกด **Yes** ที่หน้าต่าง Windows User Account Control (UAC) ตัวติดตั้งจะร้องขอสิทธิ์ Administrator โดยอัตโนมัติ

</details>

<details>
<summary><strong>สถานะ Service แสดงเป็น Unknown หรือไม่พบ Service</strong></summary>

1. กด `Win + R`
2. พิมพ์ `services.msc` แล้วกด Enter
3. ตรวจสอบชื่อ Service ของ Apache และ MySQL ว่าตรงกับ `Apache24` และ `mysql8` หรือไม่
4. หากชื่อแตกต่าง ให้แก้ไข Service Name ใน Settings แล้วกด **Save Settings**

</details>

<details>
<summary><strong>โปรแกรมไม่พบไฟล์ Config</strong></summary>

ตรวจสอบตำแหน่งไฟล์ `httpd.conf` และ `my.ini` ใน Settings ว่าเลือกไฟล์ถูกต้องและไฟล์ยังอยู่ในตำแหน่งดังกล่าว รวมถึงตรวจสอบสิทธิ์การเขียนไฟล์ของบัญชี Administrator

</details>

<details>
<summary><strong>ไม่พบ Listen หรือ port ใน [mysqld]</strong></summary>

โปรแกรมจะไม่เพิ่มคำสั่งลงในไฟล์โดยคาดเดา ให้ตรวจสอบไฟล์ Config ด้วยตนเองว่ามี `Listen <port>` ใน Apache หรือ `port=<port>` ภายในส่วน `[mysqld]` ของ MySQL หรือไม่

</details>

<details>
<summary><strong>เปลี่ยน Port สำเร็จ แต่ Service ไม่สามารถ Start ได้</strong></summary>

ตรวจสอบว่า Port ไม่ได้ถูกใช้งานโดยโปรแกรมอื่น ตรวจสอบรูปแบบคำสั่งในไฟล์ Config และดูไฟล์สำรอง `.bak` เพื่อเปรียบเทียบหรือกู้คืนค่าเดิม จากนั้นตรวจสอบ Log ของ Apache หรือ MySQL เพิ่มเติม

</details>

<details>
<summary><strong>Build ไม่ผ่าน</strong></summary>

1. ตรวจสอบ Node.js ด้วย `node -v`
2. ตรวจสอบ npm ด้วย `npm -v`
3. ลบโฟลเดอร์ `node_modules` และไฟล์ `package-lock.json`
4. รัน `npm install` ใหม่
5. ตรวจสอบข้อความ Error จาก electron-builder

</details>

---

## 📁 9. โครงสร้างโปรเจกต์

```text
AppServ-Control-Center-React/
├── electron/
│   ├── main.cjs
│   ├── preload.cjs
│   └── config-editor.cjs
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── tests/
│   └── config-editor.test.cjs
├── index.html
├── package.json
├── vite.config.js
├── build_windows.bat
├── run_as_admin.bat
├── run_as_admin.ps1
├── .gitignore
└── README.md
```

---

## ℹ️ 10. รายละเอียดและข้อจำกัด

### รายละเอียดเพิ่มเติม

- มี Startup animation เมื่อเปิดโปรแกรม พร้อมเครดิตผู้พัฒนา **GMPEE1**
- ธีม Dark ใช้โทนดำแดง โดยยังคงธีม Light และ Midnight
- Font Size ใช้ค่ารากแบบ `rem` ครอบคลุมข้อความ ปุ่ม ฟอร์ม สถานะ และคำอธิบายทั่วทั้ง UI
- รองรับ `prefers-reduced-motion` ของ Windows เพื่อลดการเคลื่อนไหวตามการตั้งค่าของผู้ใช้
- NSIS Installer ใช้ `perMachine: true` และ `allowToChangeInstallationDirectory: false`
- ตัว Installer กำหนด `requireAdministrator` เพื่อร้องขอสิทธิ์ Administrator ก่อนติดตั้ง

### ข้อจำกัดในการทดสอบ

โปรแกรมออกแบบมาสำหรับ Windows และเรียก Windows Service Control Manager ผ่าน `sc.exe` โดยตรง ดังนั้นการ Build และการทดสอบ Start / Stop รวมถึงการแก้ไขไฟล์ Config ต้องดำเนินการบนเครื่อง Windows ที่ติดตั้ง AppServ จริง

การจัดเตรียม Source ZIP ในสภาพแวดล้อมที่ไม่ใช่ Windows ไม่สามารถยืนยันผลการทดสอบ Windows Services หรือยืนยันว่าได้สร้าง Installer EXE สำเร็จแล้ว

---

<div align="center">

**Made with ❤️ by GMPEE1**

_AppServ Control Center_

</div>
