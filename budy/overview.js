import { formatDate } from "./app.js";
const dom = {
    allowance: document.getElementById("allowanceOverview"),
    spent: document.getElementById("spentOverview"),

    balanceBar: document.getElementById("balanceBar"),
    allowanceBar: document.getElementById("allowanceBar"),
    spentBar: document.getElementById("spentBar"),

    balanceValue: document.getElementById("balanceValue"),
    allowanceValue: document.getElementById("allowanceValue"),
    spentValue: document.getElementById("spentValue"),

    allowanceBtn: document.querySelector(".allowancebtn"),
    expenseBtn: document.querySelector(".expensebtn"),

    filterList: document.getElementById("transactionFilter"),
    count: document.getElementById("transactionCount"),

    circle: document.getElementById("progressCircle"),
    percent: document.getElementById("percentage"),

    text: document.getElementById("overviewText")
};

let activeFilter = "expense";

const formatCurrency = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
}).format;

function totals(transactions) {
    return transactions.reduce(
        (acc, t) => {
            if (t.type === "allowance") acc.allowance += t.amount;
            if (t.type === "expense") acc.spent += t.amount;
            return acc;
        },
        { allowance: 0, spent: 0 }
    );
}

function percent(spent, allowance) {
    if (!allowance) return 0;
    return Math.min((spent / allowance) * 100, 100);
}

function updateCircle(p) {
    const deg = p * 3.6;

    dom.circle.style.background = `conic-gradient(
        #f97316 ${deg}deg,
        #ffe3d5 ${deg}deg
    )`;

    dom.percent.textContent = `${Math.round(p)}%`;
}

function renderFilter(transactions) {
    const list = transactions
        .filter(t => t.type === activeFilter)
        .slice()
        .reverse();

    dom.filterList.innerHTML = "";

    dom.count.textContent = list.length === 0 ? 
    'No items' :  
    list.length === 1 ?
    '1 item' : 
    `${list.length} items`  
   
    if (!list.length) {
        dom.filterList.innerHTML = `<li class="text-slate-500 text-center py-4">No transactions</li>`;
        return;
    }

    

    for (const t of list) {
        const li = document.createElement("li");
        const icon = t.name.charAt(0)

        li.className = "flex justify-between w-full items-center p-4 bg-slate-100 ring-1 ring-slate-200 rounded-lg shadow-sm";

        li.innerHTML = `
                    <div class="flex gap-4 items-center">
                        <span class="icon font-bold text-orange-600 bg-orange-200 py-2 px-4 rounded-full">${icon}</span>
                        <div>
                            <p class="name font-bold">${t.name}</p>
                            <p class="time opacity-60 font-semibold text-xs">${formatDate(t.date)}</p>
                        </div>
                    </div>
                    <p class="amount font-bold ${t.type === "allowance" ? "text-green-600" : "text-red-600"}">
                    ${t.type === "allowance" ? "+" : "-"} ${formatCurrency(t.amount)}
                    </p>
        `;

        dom.filterList.appendChild(li);
    }
}

function setFilterUI(type, transactions) {
    activeFilter = type;

    const isAllowance = type === "allowance";

    dom.allowanceBtn?.classList.toggle("bg-orange-600", isAllowance);
    dom.allowanceBtn?.classList.toggle("text-white", isAllowance);
    dom.allowanceBtn?.classList.toggle("bg-slate-200", !isAllowance);
    dom.allowanceBtn?.classList.toggle("text-slate-600", !isAllowance);

    dom.expenseBtn?.classList.toggle("bg-orange-600", !isAllowance);
    dom.expenseBtn?.classList.toggle("text-white", !isAllowance);
    dom.expenseBtn?.classList.toggle("bg-slate-200", isAllowance);
    dom.expenseBtn?.classList.toggle("text-slate-600", isAllowance);

    renderFilter(transactions);
}

function renderOverview(transactions, totalsData) {
    const t = totalsData || totals(transactions);

    const bal = t.allowance - t.spent;
    const p = percent(t.spent, t.allowance);

    const balanceBar = dom.balanceBar;
    const allowanceBar = dom.allowanceBar;
    const spentBar = dom.spentBar;
    
    const allowancePct = t.allowance ? 100 : 0;
    const spentPct = t.allowance ? (t.spent / t.allowance) * 100 : 0;
    const balancePct = t.allowance ? ((t.allowance - t.spent) / t.allowance) * 100 : 0;
    
    balanceBar.style.width = `${Math.max(0, Math.min(balancePct, 100))}%`;
    spentBar.style.width = `${Math.max(0, Math.min(spentPct, 100))}%`;
    allowanceBar.style.width = `${allowancePct}%`;

    dom.allowance.textContent = formatCurrency(t.allowance);
    dom.spent.textContent = formatCurrency(t.spent);

    dom.balanceValue.textContent = formatCurrency(bal);
    dom.allowanceValue.textContent = formatCurrency(t.allowance);
    dom.spentValue.textContent = formatCurrency(t.spent);

    updateCircle(p);

    dom.text.textContent =
        t.allowance > 0
            ? `Spent ${Math.round(p)}% of allowance`
            : "No allowance recorded";

    window.__transactions = transactions;
    renderFilter(transactions);
}

dom.allowanceBtn?.addEventListener("click", () => setFilterUI("allowance", window.__transactions));
dom.expenseBtn?.addEventListener("click", () => setFilterUI("expense", window.__transactions));

export { renderOverview, setFilterUI };