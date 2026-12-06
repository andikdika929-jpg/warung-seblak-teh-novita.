
const formatRupiah = angka =>
    "Rp" + Number(angka).toLocaleString("id-ID");

const defaultMenus = [
    { id: 1, nama: "Makaroni", harga: 1000, stok: 50 },
    { id: 2, nama: "Kerupuk", harga: 1000, stok: 50 },
    { id: 3, nama: "Mie", harga: 1000, stok: 50 },
    { id: 4, nama: "Sawi", harga: 1000, stok: 50 },
    { id: 5, nama: "Bakso Kecil", harga: 1000, stok: 50 },
    { id: 6, nama: "Cuanki Lidah", harga: 2000, stok: 50 },
    { id: 7, nama: "Batagor Kering", harga: 2000, stok: 50 },
    { id: 8, nama: "Jamur Enoki", harga: 2000, stok: 50 },
    { id: 9, nama: "Bakso Sedang", harga: 4000, stok: 50 },
    { id: 10, nama: "Sosis", harga: 2000, stok: 50 },
    { id: 11, nama: "Telur", harga: 4000, stok: 50 },
    { id: 12, nama: "Ceker", harga: 1000, stok: 50 },
    { id: 13, nama: "Kwetiau", harga: 1000, stok: 50 },
    { id: 14, nama: "Dumpling", harga: 2000, stok: 50 },
    { id: 15, nama: "Fish Roll", harga: 2000, stok: 50 },
    { id: 16, nama: "Crab Stick", harga: 4000, stok: 50 }
];

let menus = JSON.parse(localStorage.getItem("ws_menus")) || defaultMenus;
let orders = JSON.parse(localStorage.getItem("ws_orders")) || [];
let orderSource = "customer";
let currentRole = "";

function saveData() {
    localStorage.setItem("ws_menus", JSON.stringify(menus));
    localStorage.setItem("ws_orders", JSON.stringify(orders));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

/* NAVIGASI HALAMAN */

function showPage(pageId) {
    document.querySelectorAll("main > section").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");

    if (pageId === "orderPage") {
        renderToppings();
        updateTotal();
    }

    if (pageId === "adminPage") renderAdmin();
    if (pageId === "cashierPage") renderCashier();

    window.scrollTo(0, 0);
}

function backFromOrder() {
    if (orderSource === "cashier") {
        showPage("cashierPage");
    } else {
        showPage("homePage");
    }
}

/* MENU PELANGGAN */

function renderHomeMenu() {
    const area = document.getElementById("menuPreview");

    area.innerHTML = menus.slice(0, 6).map(menu => `
        <div class="menu-card">
            <h3>${escapeHTML(menu.nama)}</h3>
            <p>${formatRupiah(menu.harga)}</p>
            <p>Stok: ${menu.stok}</p>
        </div>
    `).join("");
}

function renderToppings() {
    const area = document.getElementById("toppingList");

    area.innerHTML = menus.map(menu => `
        <div class="topping-item">
            <input
                type="checkbox"
                id="menu-${menu.id}"
                value="${menu.id}"
                onchange="updateTotal()"
                ${menu.stok <= 0 ? "disabled" : ""}
            >
            <label for="menu-${menu.id}">
                ${escapeHTML(menu.nama)}
                - ${formatRupiah(menu.harga)}
                (Stok: ${menu.stok})
            </label>
        </div>
    `).join("");
}

function getSelectedMenus() {
    return [...document.querySelectorAll(
        "#toppingList input[type='checkbox']:checked"
    )].map(input => menus.find(menu =>
        menu.id === Number(input.value)
    )).filter(Boolean);
}

function updateTotal() {
    const total = getSelectedMenus().reduce(
        (sum, menu) => sum + menu.harga, 0
    );

    document.getElementById("orderTotal").textContent =
        "Jumlah: " + formatRupiah(total);
}

function resetOrder() {
    document.getElementById("orderForm").reset();
    renderToppings();
    updateTotal();
}

document.getElementById("orderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const nama = document.getElementById("customerName").value.trim();
    const level = document.getElementById("customerLevel").value;
    const selected = getSelectedMenus();

    if (!nama) {
        showToast("Nama pelanggan harus diisi.");
        return;
    }

    if (selected.length === 0) {
        showToast("Pilih minimal satu topping.");
        return;
    }

    const stokKurang = selected.find(menu => menu.stok <= 0);

    if (stokKurang) {
        showToast("Stok " + stokKurang.nama + " habis.");
        renderToppings();
        return;
    }

    const total = selected.reduce(
        (sum, menu) => sum + menu.harga, 0
    );

    selected.forEach(item => {
        const menu = menus.find(menu => menu.id === item.id);
        menu.stok--;
    });

    const order = {
        id: Date.now(),
        customer: nama,
        level: level,
        isi: selected.map(item => item.nama).join(", "),
        total: total,
        status: "Menunggu"
    };

    orders.push(order);
    saveData();

    showToast("Pesanan berhasil ditambahkan.");

    resetOrder();
    renderHomeMenu();

    if (orderSource === "cashier") {
        showPage("cashierPage");
    } else {
        showPage("homePage");
    }
});

/* LOGIN */

function openLogin() {
    document.getElementById("loginModal").classList.remove("hidden");
}

function closeLogin() {
    document.getElementById("loginModal").classList.add("hidden");
    document.getElementById("loginError").textContent = "";
}

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;
    const role = document.getElementById("loginRole").value;

    if (
        role === "admin" &&
        username === "admin" &&
        password === "admin123"
    ) {
        currentRole = "admin";
        closeLogin();
        this.reset();
        showPage("adminPage");
        return;
    }

    if (
        role === "kasir" &&
        username === "kasir" &&
        password === "kasir123"
    ) {
        currentRole = "kasir";
        closeLogin();
        this.reset();
        showPage("cashierPage");
        return;
    }

    document.getElementById("loginError").textContent =
        "Username atau password salah.";
});

function logout() {
    currentRole = "";
    orderSource = "customer";
    showPage("homePage");
    showToast("Berhasil logout.");
}

/* ADMIN */

function renderAdmin() {
    document.getElementById("adminOrderCount").textContent = orders.length;
    document.getElementById("adminMenuCount").textContent = menus.length;

    const pendapatan = orders.reduce(
        (sum, order) => sum + order.total, 0
    );

    document.getElementById("adminRevenue").textContent =
        formatRupiah(pendapatan);

    document.getElementById("adminOrders").innerHTML =
        orders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${escapeHTML(order.customer)}</td>
                <td>${escapeHTML(order.isi)}</td>
                <td>${formatRupiah(order.total)}</td>
                <td>${escapeHTML(order.status)}</td>
                <td>
                    <button onclick="completeOrder(${order.id})">
                        Selesai
                    </button>
                    <button class="danger" onclick="deleteOrder(${order.id})">
                        Hapus
                    </button>
                </td>
            </tr>
        `).join("");

    renderMenuTable();
}

function completeOrder(id) {
    const order = orders.find(item => item.id === id);

    if (order) {
        order.status = "Selesai";
        saveData();
        renderAdmin();
        showToast("Status pesanan diperbarui.");
    }
}

function deleteOrder(id) {
    if (!confirm("Yakin ingin menghapus pesanan ini?")) return;

    orders = orders.filter(order => order.id !== id);
    saveData();
    renderAdmin();
    showToast("Pesanan berhasil dihapus.");
}

/* KELOLA MENU ADMIN */

function renderMenuTable() {
    document.getElementById("menuTable").innerHTML =
        menus.map(menu => `
            <tr>
                <td>${menu.id}</td>
                <td>${escapeHTML(menu.nama)}</td>
                <td>${formatRupiah(menu.harga)}</td>
                <td>${menu.stok}</td>
                <td>
                    <button onclick="editMenu(${menu.id})">
                        Edit
                    </button>
                    <button class="danger" onclick="deleteMenu(${menu.id})">
                        Hapus
                    </button>
                </td>
            </tr>
        `).join("");
}

document.getElementById("menuForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("menuId").value;
    const nama = document.getElementById("menuName").value.trim();
    const harga = Number(document.getElementById("menuPrice").value);
    const stok = Number(document.getElementById("menuStock").value);

    if (!nama || harga <= 0 || stok < 0) {
        showToast("Periksa kembali data menu.");
        return;
    }

    if (id) {
        const menu = menus.find(item => item.id === Number(id));

        if (menu) {
            menu.nama = nama;
            menu.harga = harga;
            menu.stok = stok;
        }

        showToast("Menu berhasil diperbarui.");
    } else {
        menus.push({
            id: Date.now(),
            nama: nama,
            harga: harga,
            stok: stok
        });

        showToast("Menu berhasil ditambahkan.");
    }

    saveData();
    resetMenuForm();
    renderAdmin();
    renderHomeMenu();
});

function editMenu(id) {
    const menu = menus.find(item => item.id === id);

    if (!menu) return;

    document.getElementById("menuId").value = menu.id;
    document.getElementById("menuName").value = menu.nama;
    document.getElementById("menuPrice").value = menu.harga;
    document.getElementById("menuStock").value = menu.stok;

    window.scrollTo(0, document.getElementById("menuForm").offsetTop);
}

function deleteMenu(id) {
    if (!confirm("Yakin ingin menghapus menu ini?")) return;

    menus = menus.filter(menu => menu.id !== id);
    saveData();
    renderAdmin();
    renderHomeMenu();
    showToast("Menu berhasil dihapus.");
}

function resetMenuForm() {
    document.getElementById("menuForm").reset();
    document.getElementById("menuId").value = "";
}

/* KASIR */

function renderCashier() {
    document.getElementById("cashierOrderCount").textContent =
        orders.length;

    document.getElementById("cashierOrders").innerHTML =
        orders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${escapeHTML(order.customer)}</td>
                <td>${escapeHTML(order.isi)}</td>
                <td>${formatRupiah(order.total)}</td>
                <td>${escapeHTML(order.status)}</td>
            </tr>
        `).join("");
}

function startCashierOrder() {
    orderSource = "cashier";
    showPage("orderPage");
}

/* SAAT HALAMAN DIBUKA */

saveData();
renderHomeMenu();
renderToppings();
