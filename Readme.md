---
# Kantin Labtek V Microservices Integration
Aplikasi sistem manajemen kantin kampus berbasis arsitektur Microservices. Aplikasi ini mendemonstrasikan integrasi antara dua layanan backend terpisah (Order & Inventory) dan sebuah Frontend modern berbasis Web.
---

# Fitur Utama

---

# Manajemen Inventaris Lengkap (CRUD):

a. Melihat daftar menu.
b. Menambah menu baru.
c. Mengupdate harga/nama menu.
d. Menghapus menu.
e. Fitur Restock (Menambah stok tanpa mereset data).

# Sistem Pemesanan Terintegrasi:

a. Validasi stok real-time (mengurangi stok di Inventory Service saat pesanan dibuat).
b. Menolak pesanan jika stok tidak cukup atau ID salah.
c. Menyimpan riwayat transaksi (Order History).

- Frontend: Berjalan di browser, bertugas menampilkan UI dan mengirim request HTTP.
- Order Service: Mengatur logika pemesanan, menghubungkan user dengan inventory.
- Inventory Service: Menyimpan data menu, mengelola stok, dan validasi ID.

# Tech Stack

- Backend: Node.js, Express.js, Axios, CORS, Dotenv.
- Frontend: HTML5, CSS3 (Modern UI), Vanilla JS.
- Deployment: Localhost

---

# Struktur Project

---

```text
canteen-system/
│
├── inventory-service/          # Layanan 1: Pengelola Stok
│   ├── node_modules/
│   ├── .env                     # Konfigurasi PORT=9697
│   └── index.js                 # Kode Server Inventory
│
├── order-service/               # Layanan 2: Pengelola Pesanan
│   ├── node_modules/
│   ├── .env                     # Konfigurasi PORT=9698 & URL Inventory
│   └── index.js                 # Kode Server Order
│
└── frontend/                    # Antarmuka Web
    ├── index.html
    ├── style.css
    └── script.js

```

---

# Prasyarat

---

- Node.js (Versi 14 atau lebih disarankan). Download di sini.
- Web Browser modern (Google Chrome/Edge/Firefox).

---

# Cara Menjalankan API INVENTORY dan ORDER

---

1. INSTALL API
   Buka terminal, masuk ke masing-masing folder service dan jalankan perintah install:

# Masuk ke folder Inventory Service

cd inventory-service
npm install express cors
cd ..

# Masuk ke folder Order Service

cd order-service
npm install express axios cors dotenv
cd ..

2. RUN API INVENTORY SERVICE

- Buka sebuah terminal
- cd ke folder inventory
- jalankan node index.js
  Seharusnya muncul pesan : Inventory Service berjalan di http://localhost:9697

3. RUN API ORDER SERVICE

- Buka terminal baru
- cd ke folder order
- Sebelum itu, pastikan file .env berisi:
  PORT=9698
  INVENTORY_SERVICE_URL=http://localhost:9697
- jalankan node index.js
  Seharusnya muncul pesan : Order Service berjalan di http://localhost:9698

4. RUN FRONTEND

- Buka folder frontend
- Install extension Live Server (jika belum)
- Klik kalan index.html, "Run with live server"

---

# MANUAL TESTING (KALAU INGIN TEST TANPA FE)

---

```
COMMAND API INVENTORY
```

# Melihat Semua Menu (GET /items)

curl http://localhost:9697/items

# Menambah Menu Baru (POST /items)

curl -X POST http://localhost:9697/items -H "Content-Type: application/json" -d "{\"name\": \"Es Teh Anget\", \"price\": 15000, \"stock\": 20}"

# Update Harga/Info Menu (PUT /items/:id)

curl -X PUT http://localhost:9697/items/1 -H "Content-Type: application/json" -d "{\"price\": 25000}"

# Restock / Tambah Stok (PATCH /items/:id/restock)

curl -X PATCH http://localhost:9697/items/3/restock -H "Content-Type: application/json" -d "{\"quantity\": 50}"

# Hapus Menu (DELETE /items/:id)

curl -X DELETE http://localhost:9697/items/12

```
COMMAND API ORDER
```

# Melihat Riwayat Pesanan (GET /orders) <!-- YANG INI BISA BERJALAN SENDIRI -->

curl http://localhost:9698/orders

# Membuat Pesanan Sukses (POST /orders)

curl -X POST http://localhost:9698/orders -H "Content-Type: application/json" -d "{\"id\": 1, \"quantity\": 2, \"customerName\": \"Prabowo Subianto\"}"

# Test Validasi: Stok Tidak Cukup (POST /orders)

curl -X POST http://localhost:9698/orders -H "Content-Type: application/json" -d "{\"id\": 1, \"quantity\": 9999, \"customerName\": \"Whaler\"}"

# Test Validasi: ID Tidak Ditemukan (POST /orders)

curl -X POST http://localhost:9698/orders -H "Content-Type: application/json" -d "{\"id\": 888, \"quantity\": 1, \"customerName\": \"Tes ID Salah\"}"
