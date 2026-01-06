// Order Service
// Padmanabha Adyaksa S - 18222142

require('dotenv').config(); 
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
let orderHistory = [];

app.use(cors());
app.use(express.json());

const INVENTORY_URL = process.env.INVENTORY_SERVICE_URL;

// Routes
// Endpoint Order
app.post('/orders', async (req, res) => {
    const { id, quantity, customerName } = req.body;

    if (!id || !quantity) {
        return res.status(400).json({ 
            status: "error", 
            message: "Harap sertakan id dan quantitynya" 
        });
    }

    try {
        console.log(`[Order] Menerima pesanan dari ${customerName} untuk ID: ${id}`);

        // menghubungi API INVENTORY 
        const inventoryResponse = await axios.post(`${INVENTORY_URL}/deduct`, {
            id: id,       
            quantity: quantity 
        });

        // if sukses (Status 200)
        if (inventoryResponse.status === 200) {
            const productData = inventoryResponse.data.data;
            // Instansiasi Objek Pesanan
            const newOrder = {
                orderId: Date.now(), // Unik
                timestamp: new Date().toISOString(),
                customer: customerName,
                item: productData.name,
                itemId: id,
                quantity: quantity,
                totalPrice: productData.price * quantity,
                status: "COMPLETED"
            };
            orderHistory.push(newOrder);
            res.status(201).json({
                status: "success",
                message: "Pesanan telah berhasil dibuat!",
                orderDetails: newOrder
        });
    }

    } catch (error) {
        // If gagal (Tidak ada stok / Salah ID)
        console.error("[Order] Error:", error.response?.data?.message);

        // Error message ke user
        const errorMessage = error.response?.data?.message || "Terjadi kesalahan pada server";
        
        res.status(400).json({
            status: "error",
            message: errorMessage
        });
    }
});

// Order History
app.get('/orders', (req, res) => {
    res.json({
        status: "success",
        totalOrders: orderHistory.length,
        data: orderHistory
    });
});

// Run
const PORT = process.env.PORT || 9698;
app.listen(PORT, () => {
    console.log(`Order Service berjalan di http://localhost:${PORT}`);
    console.log(`Menghubungi Inventory di: ${INVENTORY_URL}`);
});