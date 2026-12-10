
// =====================================================
// SHOPPING PORTAL - COMPLETE JAVASCRIPT
// Supabase + Search + Filter + Sort + Cart + Compare
// =====================================================

// 1. SUPABASE CONFIGURATION

const SUPABASE_URL = "https://honmdnftzglvgjdkifzs.supabase.co
";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__xY7W3MS8r9JRyCEIlP7Ww_JDLJTWBw";

let supabaseClient = null;

if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Supabase library not loaded. Check your HTML script tags.");
} else if (
    SUPABASE_URL === "YOUR_PROJECT_URL" ||
    SUPABASE_PUBLISHABLE_KEY === "YOUR_PUBLISHABLE_KEY" ||
    !SUPABASE_URL.trim() ||
    !SUPABASE_PUBLISHABLE_KEY.trim()
) {
    console.error("Please enter your Supabase URL and publishable key.");
} else {
    try {
        supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_PUBLISHABLE_KEY
        );
    } catch (error) {
        console.error("Supabase connection error:", error);
    }
}

// 2. GLOBAL VARIABLES

let products = [];
let cart = [];
let selectedProducts = [];
let currentCategory = "All";

// 3. HELPER FUNCTIONS

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatPrice(value) {
    const amount = Number(value);
    return (Number.isFinite(amount) ? amount : 0)
        .toLocaleString("en-IN");
}

function showMessage(element, message, className = "text-center") {
    if (element) {
        element.innerHTML =
            `<p class="${className}">${escapeHTML(message)}</p>`;
    }
}

// 4. LOAD PRODUCTS FROM SUPABASE

async function loadProducts() {
    const productList = getElement("productList");

    if (!productList) {
        console.error("productList element not found in HTML.");
        return;
    }

    if (!supabaseClient) {
        showMessage(
            productList,
            "Supabase is not configured. Check your URL and key.",
            "text-danger text-center"
        );
        return;
    }

    showMessage(productList, "Loading products...");

    try {
        const { data, error } = await supabaseClient
            .from("products")
            .select("*")
            .order("id", { ascending: true });

        if (error) {
            throw error;
        }

        products = Array.isArray(data) ? data : [];

        renderProducts();

    } catch (error) {
        console.error("Supabase error:", error);

        showMessage(
            productList,
            "Unable to load products. Check your database table and SELECT policy.",
            "text-danger text-center"
        );
    }
}

// 5. SEARCH PRODUCTS

function searchProducts() {
    renderProducts();
}

// 6. FILTER PRODUCTS BY CATEGORY

function filterCategory(category) {
    currentCategory = category || "All";
    renderProducts();
}

// 7. SORT PRODUCTS BY PRICE

function sortProducts() {
    renderProducts();
}

// 8. GET FILTERED AND SORTED PRODUCTS

function getVisibleProducts() {
    const searchInput = getElement("searchInput");
    const sortSelect = getElement("sortSelect");

    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    let result = products.filter(product => {
        const name = String(product.name ?? "").toLowerCase();
        const brand = String(product.brand ?? "").toLowerCase();
        const category = String(product.category ?? "").toLowerCase();

        const matchesSearch =
            name.includes(searchText) ||
            brand.includes(searchText) ||
            category.includes(searchText);

        const matchesCategory =
            currentCategory === "All" ||
            category === String(currentCategory).toLowerCase();

        return matchesSearch && matchesCategory;
    });

    if (sortSelect && sortSelect.value === "lowToHigh") {
        result.sort((a, b) =>
            Number(a.price ?? 0) - Number(b.price ?? 0)
        );
    }

    if (sortSelect && sortSelect.value === "highToLow") {
        result.sort((a, b) =>
            Number(b.price ?? 0) - Number(a.price ?? 0)
        );
    }

    return result;
}

// 9. DISPLAY PRODUCTS

function renderProducts() {
    displayProducts(getVisibleProducts());
}

function displayProducts(productArray = products) {
    const productList = getElement("productList");

    if (!productList) {
        console.error("productList element not found.");
        return;
    }

    if (!Array.isArray(productArray) || productArray.length === 0) {
        showMessage(productList, "No products found.");
        return;
    }

    productList.innerHTML = productArray.map(product => {
        const id = Number(product.id);

        if (!Number.isFinite(id)) return "";

        const name = escapeHTML(product.name || "Unnamed product");
        const brand = escapeHTML(product.brand || "");
        const category = escapeHTML(product.category || "");
        const processor = escapeHTML(product.processor || "N/A");
        const storage = escapeHTML(product.storage || "N/A");
        const image = escapeHTML(product.image || "📦");
        const price = formatPrice(product.price);

        return `
            <div class="col-md-4 col-lg-3 mb-4">

                <div class="card product-card h-100 shadow-sm">

                    <div class="product-image">
                        <span>${image}</span>
                    </div>

                    <div class="card-body d-flex flex-column">

                        <h5 class="card-title">${name}</h5>

                        <p class="text-muted mb-1">
                            ${brand}
                        </p>

                        <p class="small mb-1">
                            ${category}
                        </p>

                        <p class="small mb-1">
                            Processor: ${processor}
                        </p>

                        <p class="small mb-2">
                            Storage: ${storage}
                        </p>

                        <h5 class="text-primary">
                            ₹${price}
                        </h5>

                        <div class="mt-auto">

                            <button
                                type="button"
                                class="btn btn-primary w-100 mb-2"
                                onclick="addToCart(${id})">
                                Add to Cart
                            </button>

                            <button
                                type="button"
                                class="btn btn-outline-secondary w-100"
                                onclick="compareProduct(${id})">
                                Compare
                            </button>

                        </div>

                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// 10. ADD PRODUCTS TO CART

function addToCart(productId) {
    const product = products.find(
        item => Number(item.id) === Number(productId)
    );

    if (!product) {
        console.warn("Product not found:", productId);
        return;
    }

    const existingItem = cart.find(
        item => Number(item.id) === Number(productId)
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();

    alert(`${product.name || "Product"} added to cart!`);
}

// 11. UPDATE CART

function updateCart() {
    const cartItems = getElement("cartItems");
    const cartCount = getElement("cartCount");
    const cartTotal = getElement("cartTotal");

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (total, item) =>
            total + Number(item.price ?? 0) * item.quantity,
        0
    );

    if (cartCount) {
        cartCount.textContent = String(totalItems);
    }

    if (cartTotal) {
        cartTotal.textContent = `₹${formatPrice(totalPrice)}`;
    }

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="d-flex justify-content-between align-items-center border-bottom py-3">

            <div>
                <strong>${escapeHTML(item.name || "Product")}</strong>

                <p class="mb-0">
                    ₹${formatPrice(item.price)} × ${item.quantity}
                </p>
            </div>

            <div>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-secondary"
                    onclick="changeQuantity(${Number(item.id)}, -1)">
                    −
                </button>

                <span class="mx-2">${item.quantity}</span>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-secondary"
                    onclick="changeQuantity(${Number(item.id)}, 1)">
                    +
                </button>

                <button
                    type="button"
                    class="btn btn-sm btn-danger ms-2"
                    onclick="removeFromCart(${Number(item.id)})">
                    Remove
                </button>

            </div>

        </div>
    `).join("");
}

// 12. CHANGE CART QUANTITY

function changeQuantity(productId, change) {
    const item = cart.find(
        product => Number(product.id) === Number(productId)
    );

    if (!item) return;

    item.quantity += Number(change);

    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCart();
    }
}

// 13. REMOVE PRODUCT FROM CART

function removeFromCart(productId) {
    cart = cart.filter(
        item => Number(item.id) !== Number(productId)
    );

    updateCart();
}

// 14. COMPARE PRODUCTS (MAXIMUM 3)

function compareProduct(productId) {
    const product = products.find(
        item => Number(item.id) === Number(productId)
    );

    if (!product) return;

    const alreadySelected = selectedProducts.some(
        item => Number(item.id) === Number(productId)
    );

    if (alreadySelected) {
        alert("This product is already selected.");
        return;
    }

    if (selectedProducts.length >= 3) {
        alert("You can compare a maximum of 3 products.");
        return;
    }

    selectedProducts.push(product);

    displayComparison();
}

// 15. DISPLAY PRODUCT COMPARISON

function displayComparison() {
    const comparisonResult = getElement("comparisonResult");

    if (!comparisonResult) return;

    if (selectedProducts.length === 0) {
        comparisonResult.innerHTML =
            "<p>No products selected for comparison.</p>";
        return;
    }

    const rows = [
        ["Brand", p => escapeHTML(p.brand || "N/A")],
        ["Category", p => escapeHTML(p.category || "N/A")],
        ["Price", p => `₹${formatPrice(p.price)}`],
        ["Processor", p => escapeHTML(p.processor || "N/A")],
        ["Storage", p => escapeHTML(p.storage || "N/A")]
    ];

    comparisonResult.innerHTML = `
        <div class="table-responsive">

            <table class="table table-bordered text-center">

                <thead>
                    <tr>
                        <th>Feature</th>

                        ${selectedProducts.map(product =>
                            `<th>${escapeHTML(product.name || "Product")}</th>`
                        ).join("")}

                    </tr>
                </thead>

                <tbody>

                    ${rows.map(([label, valueFunction]) => `
                        <tr>
                            <th>${label}</th>

                            ${selectedProducts.map(product =>
                                `<td>${valueFunction(product)}</td>`
                            ).join("")}

                        </tr>
                    `).join("")}

                    <tr>
                        <th>Action</th>

                        ${selectedProducts.map(product => `
                            <td>
                                <button
                                    type="button"
                                    class="btn btn-sm btn-danger"
                                    onclick="removeComparison(${Number(product.id)})">
                                    Remove
                                </button>
                            </td>
                        `).join("")}

                    </tr>

                </tbody>

            </table>

        </div>
    `;
}

// 16. REMOVE PRODUCT FROM COMPARISON

function removeComparison(productId) {
    selectedProducts = selectedProducts.filter(
        product => Number(product.id) !== Number(productId)
    );

    displayComparison();
}

// 17. CHECKOUT (DEMO ONLY)

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const total = cart.reduce(
        (sum, item) =>
            sum + Number(item.price ?? 0) * item.quantity,
        0
    );

    alert(
        "Order placed successfully!\n" +
        `Total Amount: ₹${formatPrice(total)}\n\n` +
        "This is a demo checkout. No payment was collected."
    );

    cart = [];

    updateCart();
}

// 18. INITIALIZE WEBSITE

function initializeShoppingPortal() {
    const searchInput = getElement("searchInput");
    const sortSelect = getElement("sortSelect");

    if (searchInput && !searchInput.dataset.listenerAttached) {
        searchInput.addEventListener("input", searchProducts);
        searchInput.dataset.listenerAttached = "true";
    }

    if (sortSelect && !sortSelect.dataset.listenerAttached) {
        sortSelect.addEventListener("change", sortProducts);
        sortSelect.dataset.listenerAttached = "true";
    }

    updateCart();
    displayComparison();
    loadProducts();
}

// 19. PAGE LOAD EVENT

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeShoppingPortal,
        { once: true }
    );

} else {

    initializeShoppingPortal();

}
