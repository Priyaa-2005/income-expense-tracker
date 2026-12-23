// PocketWise - Income & Expense Tracker

const STORAGE_KEY = "pocketwise_transactions";

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const formError = document.getElementById("formError");
const transactionList = document.getElementById("transactionList");
const emptyState = document.getElementById("emptyState");
const filterType = document.getElementById("filterType");
const searchInput = document.getElementById("searchInput");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEdit");

let transactions = loadTransactions();
let editingId = null;

// Read saved transactions safely from LocalStorage.
function loadTransactions() {
  try {
    const savedTransactions = localStorage.getItem(STORAGE_KEY);
    return savedTransactions ? JSON.parse(savedTransactions) : [];
  } catch (error) {
    console.error("Could not read saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

function updateSummary() {
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  document.getElementById("totalIncome").textContent = formatCurrency(totalIncome);
  document.getElementById("totalExpenses").textContent = formatCurrency(totalExpenses);
  document.getElementById("balance").textContent = formatCurrency(totalIncome - totalExpenses);
}

function renderTransactions() {
  const selectedType = filterType.value;
  const searchTerm = searchInput.value.trim().toLowerCase();

  const visibleTransactions = transactions
    .filter((transaction) => selectedType === "all" || transaction.type === selectedType)
    .filter((transaction) =>
      transaction.description.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm)
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  transactionList.innerHTML = "";

  visibleTransactions.forEach((transaction) => {
    const row = document.createElement("tr");
    const sign = transaction.type === "income" ? "+" : "−";
    const amountClass = transaction.type === "income" ? "amount-income" : "amount-expense";
    const icon = transaction.type === "income" ? "↙" : "↗";

    row.innerHTML = `
      <td>
        <div class="transaction-name">
          <span class="transaction-icon" aria-hidden="true">${icon}</span>
          <span>${escapeHTML(transaction.description)}
            <span class="transaction-meta">${escapeHTML(transaction.category)}</span>
          </span>
        </div>
      </td>
      <td>${formatDate(transaction.date)}</td>
      <td class="${amountClass}">${sign}${formatCurrency(transaction.amount)}</td>
      <td>
        <div class="action-buttons">
          <button class="small-action" type="button" data-action="edit" data-id="${transaction.id}" aria-label="Edit ${escapeHTML(transaction.description)}">Edit</button>
          <button class="small-action" type="button" data-action="delete" data-id="${transaction.id}" aria-label="Delete ${escapeHTML(transaction.description)}">Delete</button>
        </div>
      </td>`;
    transactionList.appendChild(row);
  });

  emptyState.classList.toggle("hidden", visibleTransactions.length > 0);
  document.querySelector(".table-wrap").classList.toggle("hidden", visibleTransactions.length === 0);
  document.getElementById("listCount").textContent =
    `${visibleTransactions.length} transaction${visibleTransactions.length === 1 ? "" : "s"}`;
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function refreshApp() {
  saveTransactions();
  updateSummary();
  renderTransactions();
}

function resetForm() {
  transactionForm.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  editingId = null;
  submitButton.textContent = "＋ Add transaction";
  cancelEditButton.classList.add("hidden");
  document.getElementById("formTitle").textContent = "Add transaction";
  formError.textContent = "";
}

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description || !amountInput.value || !date) {
    formError.textContent = "Please fill in all the fields.";
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    formError.textContent = "Please enter an amount greater than zero.";
    return;
  }

  const transactionData = {
    description,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date
  };

  if (editingId) {
    transactions = transactions.map((transaction) =>
      transaction.id === editingId ? { ...transaction, ...transactionData } : transaction
    );
  } else {
    transactions.push({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      ...transactionData
    });
  }

  resetForm();
  refreshApp();
});

transactionList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const transaction = transactions.find((item) => item.id === button.dataset.id);
  if (!transaction) return;

  if (button.dataset.action === "delete") {
    if (confirm(`Delete "${transaction.description}"?`)) {
      transactions = transactions.filter((item) => item.id !== transaction.id);
      if (editingId === transaction.id) resetForm();
      refreshApp();
    }
  }

  if (button.dataset.action === "edit") {
    editingId = transaction.id;
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;
    submitButton.textContent = "Save changes";
    cancelEditButton.classList.remove("hidden");
    document.getElementById("formTitle").textContent = "Edit transaction";
    formError.textContent = "";
    descriptionInput.focus();
    document.querySelector(".form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

cancelEditButton.addEventListener("click", resetForm);
filterType.addEventListener("change", renderTransactions);
searchInput.addEventListener("input", renderTransactions);

document.getElementById("exportButton").addEventListener("click", () => {
  if (transactions.length === 0) {
    alert("There are no transactions to export yet.");
    return;
  }

  const headers = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(({ description, amount, type, category, date }) =>
    [description, amount, type, category, date]
  );
  const csvContent = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const file = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pocketwise-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  document.getElementById("themeToggle").textContent = isLight ? "☀" : "☾";
  localStorage.setItem("pocketwise_theme", isLight ? "light" : "dark");
});

function setInitialTheme() {
  const savedTheme = localStorage.getItem("pocketwise_theme");
  if (savedTheme === "light") {
    document.body.classList.add("light");
    document.getElementById("themeToggle").textContent = "☀";
  }
}

document.getElementById("todayLabel").textContent =
  new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

dateInput.value = new Date().toISOString().slice(0, 10);
setInitialTheme();
updateSummary();
renderTransactions();
