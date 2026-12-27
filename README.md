# AppServ Control Center (React + Electron)

โปรแกรม Desktop สำหรับ Windows 10/11 ใช้ React ทำหน้าจอ และ Electron เป็น Desktop Runtime/Backend เพื่อควบคุม Windows Services และแก้ไขไฟล์ Config จริง โดยไม่ต้องใช้ Rust

> หมายเหตุ: การพัฒนาหรือ Build ต้องใช้ Node.js และ npm บนเครื่องผู้พัฒนา แต่ไฟล์ติดตั้ง Windows ที่สร้างด้วย electron-builder จะรวม Electron Runtime ไปด้วย ผู้ใช้ปลายทางไม่ต้องติดตั้ง Node.js และไม่ต้องเปิด Browser แยก

## ความสามารถ

- Dashboard แสดงสถานะ Apache และ MySQL จาก Windows Service Control Manager (`sc.exe query`) และอัปเดตทุก 2 วินาที
- Start / Stop Services จริง (`sc.exe start` / `sc.exe stop`)
- เปลี่ยน Apache Port โดยแก้ `Listen` ที่ตรงกับ Port ปัจจุบัน และอัปเดต `ServerName localhost` หากมีอยู่
- เปลี่ยน MySQL Port เฉพาะในส่วน `[mysqld]` ของ `my.ini`
- Reset Apache เป็น 80 หรือ MySQL เป็น 3306 และเขียนลงไฟล์ Config จริง
- สำรอง Config ก่อนแก้ไขเป็น `.bak` หากมี `.bak` เดิมอยู่ จะสร้างไฟล์สำรองแบบมี timestamp เพื่อไม่เขียนทับ backup เก่า
- ป้องกันการแก้ Port ขณะ Service ไม่ได้อยู่ในสถานะ Stopped
- ตรวจสอบ Port เป็นจำนวนเต็ม 1–65535 และห้าม Apache/MySQL ใช้ Port ซ้ำกัน
- Settings: Dark Red (ดำแดง) / Light / Midnight, ขนาดตัวอักษร 16–22px ที่ปรับขนาดข้อความทั้งแอปทันที, Service Name และ Config Path
- Startup animation ตอนเปิดโปรแกรม พร้อมเครดิตผู้พัฒนา GMPEE1
- บันทึก Settings ในไฟล์ JSON ภายใต้โฟลเดอร์ `userData` ของ Electron ใน `%APPDATA%`
- Windows installer ตั้งค่า `requireAdministrator` เพื่อขอสิทธิ์ Administrator

## โครงสร้างโปรเจกต์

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

## ข้อกำหนดสำหรับเครื่องพัฒนา

- Windows 10 หรือ Windows 11 64-bit
- Node.js 20.19+ หรือ 22.12+
- npm (ติดตั้งมาพร้อม Node.js)
- อินเทอร์เน็ตในขั้นตอน `npm install` ครั้งแรก เพื่อดาวน์โหลด Dependencies

## ทดลองรันแบบ Development

1. ติดตั้ง Node.js LTS
2. แตก ZIP ไปยังโฟลเดอร์ที่ต้องการ
3. เปิด Command Prompt หรือ PowerShell ในโฟลเดอร์โปรเจกต์
4. รันคำสั่ง:

```bat
npm install
npm run dev
```

สำหรับการทดลองควบคุม Services และแก้ Config ให้เปิด Command Prompt แบบ Administrator หรือใช้ `run_as_admin.bat` (ไฟล์นี้ใช้สำหรับโหมด Development)

## Build เป็น Windows EXE / Installer

บน Windows ให้ดับเบิลคลิก `build_windows.bat` หรือรัน:

```bat
npm install
npm run dist
```

เมื่อ Build สำเร็จ ไฟล์ติดตั้งจะอยู่ในโฟลเดอร์ `release/` โดยชื่อไฟล์จะมีลักษณะ `AppServ Control Center Setup 1.1.0.exe` ตัว Installer และโปรแกรมที่ติดตั้งจะขอสิทธิ์ Administrator ผ่าน Windows UAC

## การใช้งาน

### Dashboard

- สถานะ `Running`, `Stopped`, `Starting`, `Stopping` และ `Unknown` มาจาก Windows Services จริง
- โหลด Port ปัจจุบันจากไฟล์ Config จริงเมื่ออ่าน Settings เพื่อรองรับค่าที่ตั้งไว้ก่อนติดตั้งโปรแกรมนี้
- หาก Service หยุดอยู่ ปุ่มจะแสดง `Start Service`; หากกำลังทำงานจะแสดง `Stop Service`
- ช่อง Port อยู่ทางขวาของชื่อบริการ กด Enter เพื่อบันทึก ไม่มีปุ่ม Enter บนหน้าจอ
- Port เปลี่ยนได้เฉพาะเมื่อ Service อยู่ในสถานะ `Stopped`
- ปุ่ม Reset แยกการทำงานระหว่าง Apache และ MySQL

### Settings

- เปลี่ยนธีมได้ทันที
- ปรับ Font Size ได้ทันที
- แก้ Service Name และ Config Path แล้วกด `Save Settings`
- เมื่อเปลี่ยน Config Path โปรแกรมจะใช้ไฟล์ที่ระบุในการเปลี่ยน Port ครั้งถัดไป

## ความปลอดภัยของการแก้ Config

- โปรแกรมจะตรวจว่า Service อยู่ในสถานะ `Stopped` ก่อนแก้ไข Port
- ก่อนเขียนไฟล์ จะอ่านและตรวจหา directive ที่ต้องแก้ก่อน หากไม่พบ หรือพบรายการที่กำกวม จะหยุดและแจ้งข้อผิดพลาดแทนการเดา
- Apache จะเปลี่ยนเฉพาะ `Listen` ที่ Port ตรงกับ Port ปัจจุบันที่บันทึกใน Settings และอัปเดต `ServerName localhost` หากมี
- MySQL จะเปลี่ยนเฉพาะ `port=` ใน `[mysqld]` และปฏิเสธกรณีพบมากกว่าหนึ่งรายการ
- ไฟล์ต้นฉบับจะถูกสำรองก่อนเขียน และใช้ไฟล์ชั่วคราวก่อนแทนที่ไฟล์จริง
- การแก้ Port ผ่านหน้าจอเท่านั้นที่จะเขียนค่า Port ลง Config; Save Settings จะไม่แก้ค่า Port โดยตรง
- มีชุดทดสอบ Node.js สำหรับตรวจการแก้ directive ของ Apache/MySQL และการปฏิเสธไฟล์ที่กำกวม รันด้วย `npm test`

## Troubleshooting

### แจ้งว่าต้องใช้ Administrator

ปิดโปรแกรม แล้วเปิดใหม่โดยกด Yes ที่หน้าต่าง Windows User Account Control (UAC) ตัวติดตั้งที่ Build จากโปรเจกต์นี้จะขอสิทธิ์ Administrator โดยอัตโนมัติ

### พบ `Unknown` หรือไม่พบ Service

เปิด `services.msc` และตรวจสอบชื่อ Service จริงว่าตรงกับ `Apache24` และ `mysql8` หรือไม่ หากชื่อแตกต่าง ให้แก้ใน Settings แล้วกด Save Settings

### ไม่พบไฟล์ Config

ตรวจสอบตำแหน่ง `httpd.conf` และ `my.ini` ใน Settings และตรวจสอบว่าไฟล์มีอยู่จริงและบัญชี Administrator มีสิทธิ์เขียน

### ไม่พบ Listen หรือ port ใน [mysqld]

โปรแกรมจะไม่เพิ่ม directive แบบคาดเดา ให้ตรวจสอบไฟล์ Config ด้วยตนเองก่อนว่ามี `Listen <port>` ใน Apache หรือ `port=<port>` ภายใน `[mysqld]` ใน MySQL หรือไม่

### เปลี่ยน Port สำเร็จแต่ Service Start ไม่ขึ้น

ตรวจสอบว่า Port ไม่ชนกับโปรแกรมอื่น และตรวจ syntax ของ Config จากนั้นดูไฟล์สำรอง `.bak` เพื่อเปรียบเทียบ/กู้คืนค่าเดิม แล้วตรวจสอบ Log ของ Apache หรือ MySQL

### Build ไม่ผ่าน

ตรวจสอบเวอร์ชัน Node.js ด้วย `node -v` และ npm ด้วย `npm -v`; จากนั้นลองลบ `node_modules` และ `package-lock.json` แล้วรัน `npm install` ใหม่ อ่านข้อความ Error จาก electron-builder เพิ่มเติม

## ข้อจำกัดการทดสอบ

Source นี้ออกแบบสำหรับ Windows และเรียก Windows Service Control Manager ผ่าน `sc.exe` โดยตรง การ Build และทดสอบ Start/Stop รวมถึงการแก้ Config ต้องทำบนเครื่อง Windows ที่ติดตั้ง AppServ จริง สภาพแวดล้อมที่สร้าง Source ZIP นี้ไม่ใช่ Windows จึงไม่อ้างว่าได้ทดสอบ Service หรือสร้าง Installer EXE สำเร็จแล้ว


## การปรับแต่ง UI รุ่นนี้

- ธีม Dark เปลี่ยนเป็นโทนดำแดง (Dark Red) โดยยังคง Light และ Midnight ไว้
- Font Size ใช้ค่ารากแบบ `rem` ครอบคลุมข้อความทุกส่วนของ UI รวมถึงปุ่ม ฟอร์ม สถานะ และข้อความคำอธิบาย โดยปรับได้ 16–22px และเปลี่ยนทันที
- แสดง Startup animation เมื่อเปิดโปรแกรม พร้อมเครดิต GMPEE1
- หากต้องการปิดการเคลื่อนไหวตามการตั้งค่าระบบ Windows จะเคารพ `prefers-reduced-motion`
