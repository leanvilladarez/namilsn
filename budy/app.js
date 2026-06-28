import { renderOverview, setFilterUI } from "./overview.js";
import { loading } from "../app.js"; loading()
import { get, set } from "../storage.js";
let transactions = get('transactions') || []
const save = () => set('transactions', transactions)

const dom = {
    form: document.getElementById("form"),
    addBtn: document.getElementById("addbtn"),
    closeModal: document.getElementById("closeModal"),

    type: document.getElementById("typeInput"),
    name: document.getElementById("nameInput"),
    amount: document.getElementById("amountInput"),

    balanceHome: document.getElementById("balanceHome"),
    allowanceHome: document.getElementById("allowanceHome"),
    spentHome: document.getElementById("spentHome"),

    recent: document.getElementById("recentList"),
    history: document.getElementById("transactionList"),

    template: document.getElementById("transactionTemp"),

    pages: {
        home: document.getElementById("homePage"),
        overview: document.getElementById("overviewPage"),
        history: document.getElementById("historyPage")
    },

    nav: {
        home: document.querySelector(".home"),
        overview: document.querySelector(".overview"),
        history: document.querySelector(".history")
    },

    viewAll: document.querySelector(".viewAll")
};

const sidebar = document.getElementById("sidebar");
const settingsBtn = document.getElementById("settingsbtn");
const closeBtn = document.getElementById("closeBtn");
const clearBtn = document.getElementById("clearBtn");

settingsBtn.addEventListener("click", () => {
    sidebar.classList.remove("translate-x-full");
});

closeBtn.addEventListener("click", () => {
    sidebar.classList.add("translate-x-full");
});

clearBtn.addEventListener("click", () => {
    if (!confirm("Delete all data?")) return;

    localStorage.clear();
    location.reload();
});

const formatCurrency = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
}).format;

export const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();

    const sameDay =
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate();

    if (sameDay) {
        return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }

    return d.toLocaleDateString([], {
        month: "short",
        day: "2-digit",
        year: "numeric"
    });
};

function setPage(page) {
    Object.values(dom.pages).forEach(p => p?.classList.add("hidden"));
    Object.values(dom.nav).forEach(n => n?.classList.add("opacity-50"));

    dom.pages[page]?.classList.remove("hidden");
    dom.nav[page]?.classList.remove("opacity-50");
}

function calculateTotals() {
    let allowance = 0;
    let spent = 0;

    for (const t of transactions) {
        if (t.type === "allowance") allowance += t.amount;
        if (t.type === "expense") spent += t.amount;
    }

    const balance = allowance - spent;

    dom.balanceHome.textContent = formatCurrency(balance);
    dom.allowanceHome.textContent = formatCurrency(allowance);
    dom.spentHome.textContent = formatCurrency(spent);

    return { allowance, spent, balance };
}

function createRow(t) {
    const node = dom.template.content.cloneNode(true);

    node.querySelector(".icon").textContent = t.name?.[0] ?? "?";
    node.querySelector(".name").textContent = t.name;
    node.querySelector(".time").textContent = formatDate(t.date);

    const amount = node.querySelector(".amount");

    amount.textContent =
        (t.type === "allowance" ? "+" : "-") +
        " " +
        formatCurrency(t.amount);

    amount.classList.add(
        t.type === "allowance" ? "text-green-600" : "text-red-600"
    );

    return node;
}

function renderLists() {
    const reversed = [...transactions].reverse();

    if (!reversed.length) {
        dom.recent.innerHTML = `<li class="text-slate-500 text-center py-4">No transactions</li>`;
        dom.history.innerHTML = `<li class="text-slate-500 text-center py-4">No transactions</li>`;
        return;
    }

    const recent = reversed.slice(0, 10);

    dom.recent.innerHTML = "";
    dom.history.innerHTML = "";

    for (const t of recent) {
        dom.recent.appendChild(createRow(t));
    }

    for (const t of reversed) {
        dom.history.appendChild(createRow(t));
    }
}

function update() {
    save();
    renderLists();
    const totals = calculateTotals();
    renderOverview(transactions, totals);
}

dom.form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const type = dom.type.value;
    const name = dom.name.value.trim();
    const amount = Number(dom.amount.value);

    if (!type || !name || amount <= 0) return;

    transactions.push({
        id: crypto.randomUUID(),
        type,
        name,
        amount,
        date: new Date().toISOString()
    });

    dom.form.reset();
    dom.form.classList.add("hidden");

    update();
});

dom.addBtn?.addEventListener("click", () => {
    dom.form.classList.remove("hidden");
});

dom.closeModal?.addEventListener("click", () => {
    dom.form.classList.add("hidden");
});

dom.viewAll?.addEventListener("click", () => {
    setPage("history");
});

dom.nav.home?.addEventListener("click", () => setPage("home"));
dom.nav.overview?.addEventListener("click", () => setPage("overview"));
dom.nav.history?.addEventListener("click", () => setPage("history"));

function init() {
    setPage("home");
    update();
}

init();
