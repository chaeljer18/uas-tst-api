const API_URL = 'http://localhost:9698';

// 1. Load Menu dengan Styling Gambar
async function loadMenu() {
    try {
        const resInv = await fetch('http://localhost:9697/items');
        const items = await resInv.json();
        
        const container = document.getElementById('menu-container');
        const select = document.getElementById('itemId');
        
        container.innerHTML = '';
        select.innerHTML = '';

        items.data.forEach(item => {
            const stockClass = item.stock < 5 ? 'card-stock low' : 'card-stock';
            const stockText = item.stock < 5 ? `Stok Menipis: ${item.stock}` : `Stok: ${item.stock}`;
            
            // Generate warna placeholder berbeda tiap item
            const bgColors = ['#ffe4e6', '#dbeafe', '#fce7f3', '#dcfce7', '#ffedd5'];
            const randomColor = bgColors[item.id % bgColors.length];

            container.innerHTML += `
                <div class="card">
                    <div class="card-img-placeholder" style="background-color: ${randomColor};">
                        <img src="https://placehold.co/400x250/ffffff/1a1a1a?text=${encodeURIComponent(item.name)}" 
                             alt="${item.name}" 
                             style="width:100%; height:100%; object-fit:cover; opacity:0.8">
                    </div>
                    <div class="card-body">
                        <div class="card-title">${item.name}</div>
                        <div class="card-price">Rp ${item.price.toLocaleString('id-ID')}</div>
                        <span class="${stockClass}">${stockText}</span>
                    </div>
                </div>
            `;

            const option = document.createElement('option');
            option.value = item.id;
            option.text = `${item.name} (ID: ${item.id})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Gagal load menu:", error);
        showToast('Gagal menghubungi Inventory Service!', 'error');
        document.getElementById('menu-container').innerHTML = '<p style="text-align:center; color: #ef4444; margin-top:20px;">❌ Server Inventory Offline</p>';
    }
}

// 2. Fungsi Buat Pesanan dengan Toast
async function placeOrder() {
    const name = document.getElementById('customerName').value;
    const id = document.getElementById('itemId').value;
    const qty = document.getElementById('quantity').value;

    if(!name || !qty) {
        showToast('Mohon lengkapi Nama dan Jumlah!', 'error');
        return;
    }

    const payload = {
        customerName: name,
        id: parseInt(id),
        quantity: parseInt(qty)
    };

    // Efek loading tombol (opsional visual feedback)
    const btn = document.querySelector('.btn-primary');
    const originalText = btn.innerText;
    btn.innerText = "Processing...";
    btn.disabled = true;

    try {
        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (data.status === 'success') {
            showToast(`✅ ${data.message} (Rp ${data.orderDetails.totalPrice.toLocaleString('id-ID')})`, 'success');
            loadMenu();
            loadHistory();
            
            // Reset Form
            document.getElementById('customerName').value = '';
            document.getElementById('quantity').value = 1;
        } else {
            showToast(`❌ ${data.message}`, 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Terjadi kesalahan koneksi jaringan.', 'error');
    } finally {
        // Kembalikan tombol
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

// 3. Fungsi Load History
async function loadHistory() {
    try {
        const res = await fetch(`${API_URL}/orders`);
        const data = await res.json();
        const tbody = document.getElementById('history-body');
        
        tbody.innerHTML = '';
        
        if (data.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:2rem; color:#94a3b8">Belum ada transaksi hari ini.</td></tr>';
            return;
        }

        data.data.slice().reverse().forEach(order => {
            tbody.innerHTML += `
                <tr>
                    <td>${new Date(order.timestamp).toLocaleTimeString()}</td>
                    <td><strong>${order.customer}</strong></td>
                    <td>
                        ${order.item} <span style="color:#64748b">x${order.quantity}</span>
                    </td>
                    <td><strong>Rp ${order.totalPrice.toLocaleString('id-ID')}</strong></td>
                    <td><span class="status-badge">${order.status}</span></td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
        showToast('Gagal memuat riwayat pesanan.', 'error');
    }
}

// Helper: Fungsi Toast Notification Custom (Pengganti Alert)
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    
    container.appendChild(toast);

    // Hapus toast setelah 3 detik
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Jalankan otomatis
document.addEventListener('DOMContentLoaded', () => {
    loadMenu();
    loadHistory();
});