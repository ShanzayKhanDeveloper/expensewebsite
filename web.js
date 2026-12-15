// ======================================================
//  Personal Expense Tracker — Vanilla JS
// ======================================================

// ---------- State ----------
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// ---------- Category colours (for summary dots) ----------
const CATEGORY_COLORS = {
  Food: "#e17055",
  Transport: "#0984e3",
  Shopping: "#6c5ce7",
  Bills: "#00b894",
  Entertainment: "#fdcb6e",
  Other: "#b2bec3",
};

// ---------- DOM Elements ----------
const form             = document.getElementById("expense-form");
const nameInput        = document.getElementById("name");
const amountInput      = document.getElementById("amount");
const categoryInput    = document.getElementById("category");
const dateInput        = document.getElementById("date");
const expenseList      = document.getElementById("expense-list");
const emptyMessage     = document.getElementById("empty-message");
const totalAmount      = document.getElementById("total-amount");
const breakdownContainer = document.getElementById("category-breakdown");
const filterCategory   = document.getElementById("filter-category");

// ---------- Helper: save to localStorage ----------
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

// ---------- Render the expense list ----------
function renderList() {
  const filter = filterCategory.value;
  const filtered =
    filter === "All"
      ? expenses
      : expenses.filter((e) => e.category === filter);

  expenseList.innerHTML = "";

  if (filtered.length === 0) {
    emptyMessage.style.display = "block";
    return;
  }
  emptyMessage.style.display = "none";

  // Sort newest first
  filtered
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((exp) => {
      const li = document.createElement("li");
      li.className = "expense-item";

      li.innerHTML = `
        <div class="expense-info">
          <span class="expense-name">${escapeHTML(exp.name)}</span>
          <span class="expense-date">${formatDate(exp.date)}</span>
        </div>
        <div class="expense-right">
          <span class="badge badge-${exp.category}">${exp.category}</span>
          <span class="expense-amount">$${exp.amount.toFixed(2)}</span>
          <button class="btn-delete" title="Delete" data-id="${exp.id}">🗑️</button>
        </div>
      `;
      expenseList.appendChild(li);
    });

  // Attach delete listeners
  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => deleteExpense(btn.dataset.id));
  });
}

// ---------- Render summary ----------
function renderSummary() {
  // Total
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  totalAmount.textContent = `$${total.toFixed(2)}`;

  // Per-category breakdown
  const byCategory = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });

  breakdownContainer.innerHTML = "";
  Object.entries(byCategory).forEach(([cat, amt]) => {
    const item = document.createElement("div");
    item.className = "breakdown-item";
    item.innerHTML = `
      <span class="dot" style="background:${CATEGORY_COLORS[cat] || "#999"}"></span>
      <span>${cat}: $${amt.toFixed(2)}</span>
    `;
    breakdownContainer.appendChild(item);
  });
}

// ---------- Add expense ----------
function addExpense(e) {
  e.preventDefault();

  const newExpense = {
    id: Date.now().toString(),
    name: nameInput.value.trim(),
    amount: parseFloat(amountInput.value),
    category: categoryInput.value,
    date: dateInput.value,
  };

  // Basic validation
  if (!newExpense.name || isNaN(newExpense.amount) || newExpense.amount <= 0) {
    alert("Please fill in all fields with valid values.");
    return;
  }

  expenses.push(newExpense);
  saveExpenses();
  renderAll();

  form.reset();
  nameInput.focus();
}

// ---------- Delete expense ----------
function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  expenses = expenses.filter((e) => e.id !== id);
  saveExpenses();
  renderAll();
}

// ---------- Utilities ----------
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Prevent XSS when injecting user text
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

// ---------- Master render ----------
function renderAll() {
  renderList();
  renderSummary();
}

// ---------- Event Listeners ----------
form.addEventListener("submit", addExpense);
filterCategory.addEventListener("change", renderList);

// ---------- Init ----------
(function init() {
  // Default date = today
  dateInput.valueAsDate = new Date();

  // Seed sample data if empty (first visit)
  if (expenses.length === 0) {
    expenses = [
      { id: "1", name: "Coffee", amount: 4.5, category: "Food", date: new Date().toISOString().split("T")[0] },
      { id: "2", name: "Bus ticket", amount: 2.75, category: "Transport", date: new Date().toISOString().split("T")[0] },
    ];
    saveExpenses();
  }

  renderAll();
})();