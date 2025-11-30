// --- INITIALIZATION ---

// Inisialisasi AOS (Animate On Scroll)
AOS.init({
  duration: 1000,
  once: true,
});

let cart = [];

// Nomor WhatsApp yang baru untuk checkout
const whatsappNumber = "628999652543";

// Ambil elemen penting modal search
const searchIcon = document.getElementById("search");
const searchModal = document.getElementById("searchModal");
const closeSearch = document.getElementById("closeSearch");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");

// Hide spinner saat DOM siap
document.addEventListener("DOMContentLoaded", () => {
  // Inisialisasi Slick Carousel Gallery
  $(".gallery-slider").slick({
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    dots: true,
    arrows: false,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 600, settings: { slidesToShow: 2 } },
      { breakpoint: 480, settings: { slidesToShow: 1 } },
    ],
  });

  // Sembunyikan spinner dengan delay singkat
  const spinner = document.getElementById("loading-spinner");
  if (spinner) {
    setTimeout(() => {
      spinner.style.display = "none";
    }, 300);
  }

  // Replace feather icons
  feather.replace();

  // Load cart dari localStorage
  const storedCart = localStorage.getItem("cart");
  if (storedCart) cart = JSON.parse(storedCart);

  updateCartDisplay();
  setupCartListeners();

  // Load Tema Dark Mode
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    const iconEl = document.querySelector("#dark-mode-toggle i");
    if (iconEl) iconEl.dataset.feather = "sun";
    feather.replace();
  }

  // Setup listener pencarian
  setupSearchModalListeners();
});

// Parallax Background Effect
window.addEventListener("scroll", function () {
  const parallaxBg = document.querySelector(".parallax-bg");
  if (parallaxBg) {
    const scrolled = window.pageYOffset;
    `parallaxBg.style.transform = translateY(${scrolled * 0.5}px)`;
  }
});

// Format rupiah
const formatRupiah = (num) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
};

// Toast Notification
const showToast = (msg, type = "info") => {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  `toast.className = toast show ${type}`;
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
};

// Hamburger toggle nav
const hamburger = document.getElementById("hamburger-menu");
const navMenu = document.getElementById("navMenu");
hamburger.addEventListener("click", (e) => {
  e.preventDefault();
  navMenu.classList.toggle("active");
});
document.querySelectorAll(".nav-link").forEach((link) =>
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
  })
);

// Dark mode toggle
const darkModeToggle = document.getElementById("dark-mode-toggle");
darkModeToggle.addEventListener("click", () => {
  const body = document.body;
  body.classList.toggle("dark-mode");
  const isDark = body.classList.contains("dark-mode");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  const iconElement = document.querySelector("#dark-mode-toggle i");
  if (iconElement) {
    iconElement.dataset.feather = isDark ? "sun" : "moon";
  }
  feather.replace();
  showToast(isDark ? "Dark mode activated!" : "Light mode activated!");
});

// Contact form handler
const contactForm = document.querySelector("#contact form");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    showToast(
      `Pesan dari ${name} berhasil dikirim! Kami akan segera merespons.,"success"`
    );
    contactForm.reset();
  });
}

// CART LOGIC
let cartListenersSetup = false;
const updateCartDisplay = () => {
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalElement = document.getElementById("cartTotal");
  const cartBadge = document.getElementById("cartBadge");
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (!cartItemsContainer || !cartTotalElement || !cartBadge || !checkoutBtn)
    return;

  cartItemsContainer.innerHTML = "";
  let total = 0,
    totalItems = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="initial-message">Keranjang Anda kosong. Yuk, pesan kopi!</p>';
    checkoutBtn.disabled = true;
  } else {
    cart.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      totalItems += item.quantity;

      const itemEl = document.createElement("div");
      itemEl.classList.add("cart-item");
      itemEl.innerHTML = `
        <img src="${item.img}" alt="${
        item.name
      }" class="cart-item-image" style="width:50px; height:50px; object-fit:cover; border-radius:4px; margin-right:15px;">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <p>${formatRupiah(item.price)} x ${item.quantity}</p>
        </div>
        <div class="item-quantity-controls">
          <button class="remove-btn" data-index="${index}">-</button>
          <span>${item.quantity}</span>
          <button class="add-btn" data-index="${index}">+</button>
          <button class="delete-btn" data-index="${index}" style="background:var(--accent-color-red)">
            <i data-feather="trash-2" style="width:16px; height:16px;"></i>
          </button>
        </div>
      `;
      cartItemsContainer.appendChild(itemEl);
    });
    checkoutBtn.disabled = false;
  }
  feather.replace();
  cartTotalElement.textContent = formatRupiah(total);
  cartBadge.textContent = totalItems;
  localStorage.setItem("cart", JSON.stringify(cart));

  if (!cartListenersSetup) {
    setupCartListeners();
    cartListenersSetup = true;
  }
};

const addToCart = (name, price, desc, img) => {
  const existing = cart.find((i) => i.name === name);
  const priceInt = parseInt(price);
  if (existing) {
    existing.quantity++;
    `showToast(${name} ditambahkan lagi ke keranjang!, "success")`;
  } else {
    cart.push({ name, price: priceInt, desc, img, quantity: 1 });
    `showToast(${name} ditambahkan ke keranjang!, "success")`;
  }
  updateCartDisplay();
};

const setupCartListeners = () => {
  const cartContainer = document.getElementById("cartItems");
  if (!cartContainer) return;
  cartContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    const index = btn?.dataset.index;
    if (index === undefined) return;
    const idx = parseInt(index);
    if (btn.classList.contains("add-btn")) {
      cart[idx].quantity++;
    } else if (btn.classList.contains("remove-btn")) {
      if (cart[idx].quantity > 1) cart[idx].quantity--;
      else cart.splice(idx, 1);
    } else if (btn.classList.contains("delete-btn")) {
      cart.splice(idx, 1);
      showToast("Item dihapus dari keranjang.", "info");
    }
    updateCartDisplay();
  });
};

// Add to cart buttons
document.querySelectorAll(".menu-section .add-to-cart").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const item = e.target.closest(".menu-item");
    if (!item) return;
    const img = item.querySelector("img").src;
    addToCart(item.dataset.name, item.dataset.price, item.dataset.desc, img);
  });
});

// WhatsApp Checkout
const checkoutBtn = document.getElementById("checkoutBtn");
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    const nameInput = document.getElementById("customerName");
    const pickupOpt = document.getElementById("pickupOption");
    const notesInput = document.getElementById("notes");
    const totalEl = document.getElementById("cartTotal");

    if (!nameInput || !pickupOpt || !notesInput || !totalEl) return;

    if (cart.length === 0) {
      showToast("Keranjang masih kosong!", "error");
      return;
    }

    if (!nameInput.value.trim() || !pickupOpt.value) {
      showToast("Nama dan Opsi Pengambilan wajib diisi!", "error");
      return;
    }

    let orderText = `*-- Pesanan La Vie en Rose Cafe --\n\n*Nama: ${nameInput.value.trim()}\n*Opsi Pengambilan:* ${
      pickupOpt.value
    }`;
    if (notesInput.value.trim()) {
      `orderText += \n*Catatan:* ${notesInput.value.trim()};`;
    }
    `orderText += \n\n*Detail Pesanan:*;`;
    cart.forEach((item) => {
      orderText += `\n- ${item.name} (${item.quantity}x) - ${formatRupiah(
        item.price * item.quantity
      )}`;
    });
    `orderText += \n\n*Total Pembayaran:* ${totalEl.textContent}\n\n_Terima kasih telah memesan._;`;

    // --- BAGIAN INI TELAH DIUBAH ---
    window.open(
      `https://wa.me/${628999652543}?text=${encodeURIComponent(orderText)}`, // Menggunakan variabel whatsappNumber baru
      "_blank"
    );

    // Clear cart and form
    cart = [];
    updateCartDisplay();
    nameInput.value = "";
    pickupOpt.value = "";
    notesInput.value = "";
    showToast("Pesanan berhasil dikirim ke WhatsApp!", "success");
  });
}

// --- SEARCH MODAL FUNCTIONS ---
// (VERSI YANG BENER – SUDAH DIPINDAH KE DALAM DOMContentLoaded)

document.addEventListener("DOMContentLoaded", () => {

  // ambil semua menu-item SETELAH DOM siap
  window.menuItemsData = Array.from(document.querySelectorAll(".menu-item")).map(item => ({
    name: item.dataset.name.toLowerCase(),
    element: item
  }));

  // --- SEARCH LISTENERS ---
  function goToMenuItem(name) {
    const item = menuItemsData.find(m => m.name === name);
    if (!item) return;

    item.element.scrollIntoView({ behavior: "smooth", block: "center" });
    searchModal.classList.remove("active");
  }

  function performSearch(query) {
    const q = query.toLowerCase().trim();
    searchResults.innerHTML = "";

    if (q === "") return;

    const matches = menuItemsData.filter(item => item.name.startsWith(q));

    if (matches.length === 0) {
      searchResults.innerHTML = `<p class="no-result">Tidak ada menu yang cocok.</p>`;
      return;
    }

    matches.forEach(item => {
      const resultEl = document.createElement("div");
      resultEl.classList.add("search-result-item");
      resultEl.textContent = item.name.charAt(0).toUpperCase() + item.name.slice(1);
      resultEl.addEventListener("click", () => goToMenuItem(item.name));
      searchResults.appendChild(resultEl);
    });
  }

  // buka modal pencarian
  searchIcon.addEventListener("click", () => {
    searchModal.classList.add("active");
    searchInput.focus();
  });

  // tutup modal pencarian
  closeSearch.addEventListener("click", () => {
    searchModal.classList.remove("active");
    searchResults.innerHTML = "";
    searchInput.value = "";
  });

  // input event
  searchInput.addEventListener("input", () => {
    performSearch(searchInput.value);
  });

}); // END DOMContentLoaded
