let expenses = [
  { id: 1, title: "Lunch", amount: 150, category: "Food" },
  { id: 2, title: "Jeepney fare", amount: 25, category: "Transport" },
  { id: 3, title: "Notebook", amount: 80, category: "School Supplies" },
  { id: 4, title: "Milk tea", amount: 95, category: "Food" },
  { id: 5, title: "Emergency fund", amount: 500, category: "Savings" },
];

let nextId = 6;


let currentView = "home";


let currentFilter = null;

const categories = ["Food", "Transport", "Savings", "School Supplies"];

// Using Filter and Search term for the "All" page
let allFilter = "All";
let allSearchTerm = "";

// using .find() to get the heading of each book
const bookInfo = [
  { category: "Food", heading: "Food Expenses" },
  { category: "Transport", heading: "Transport Expenses" },
  { category: "Savings", heading: "Savings" },
  { category: "School Supplies", heading: "School Supplies" },
];

// ---------- DOM references ----------
const page = document.getElementById("page");
const container = document.getElementById("container");
const detail = document.getElementById("detail");
const addView = document.getElementById("add-view");
const allView = document.getElementById("all-view");
const shelf = document.getElementById("shelf");
const picks = document.querySelectorAll(".pick"); // the books
const summaryTotal = document.getElementById("summary-total");
const summaryBars = document.getElementById("summary-bars");
const navButtons = document.querySelectorAll(".nav-btn");

const allFilters = document.getElementById("all-filters");
const allSearchEl = document.getElementById("all-search");
const allList = document.getElementById("all-list");
const allTotal = document.getElementById("all-total");

const panelTitle = document.getElementById("panel-title");
const list = document.getElementById("expense-list");
const total = document.getElementById("total");
const backBtn = document.getElementById("back-btn");
const addToBtn = document.getElementById("add-to-btn");

const form = document.getElementById("expense-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const errorBox = document.getElementById("error");
const successBox = document.getElementById("success");


// ---------- Functions ----------

// 1. FUNCTION DECLARATION: calculates the total using .reduce().
function calculateTotal(items) {
  return items.reduce((sum, { amount }) => sum + amount, 0);
}

// 2. FUNCTION EXPRESSION: used to for currency
const formatMoney = function (value) {
  return "₱" + value.toFixed(2);
};

// Returns the expenses  using .filter()
// Arrow function used
function getExpensesFor(category) {
  return expenses.filter((expense) =>
    category === "All" ? true : expense.category === category
  );
}


function getVisibleExpenses() {
  return currentFilter === null ? [] : getExpensesFor(currentFilter);
}


function categoryClass(category) {
  return category.replace(/\s+/g, "-");
}


function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
}

// Using .map() to create the HTML for each expense in a list
function renderItems(items) {
  if (items.length === 0) {
    return '<li class="empty">Nothing here yet.</li>';
  }

  return items
    .map((expense) => {
      const { title, amount, category } = expense;
      return `
        <li>
          <span class="entry-title">${escapeHtml(title)}
            <span class="entry-cat">${category}</span>
          </span>
          <span class="entry-amount">${formatMoney(amount)}</span>
        </li>`;
    })
    .join("");
}


function renderShelf() {
  picks.forEach((pick) => {
    const { category } = pick.dataset;
    const isActive = category === currentFilter && currentView === "book";

    pick.classList.toggle("active", isActive);
    pick.setAttribute("aria-pressed", String(isActive));
  });
}


function renderSummary() {
  const grandTotal = calculateTotal(expenses);
  summaryTotal.textContent = formatMoney(grandTotal);

  summaryBars.innerHTML = categories
    .map((category) => {
      const subtotal = calculateTotal(getExpensesFor(category));

      const percent = grandTotal === 0 ? 0 : Math.round((subtotal / grandTotal) * 100);
      return `
        <li>
          <div class="bar-head"><span>${category}</span><span>${formatMoney(subtotal)}</span></div>
          <div class="bar-track" role="progressbar" aria-label="${category} share of total"
               aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
            <div class="bar-fill ${categoryClass(category)}" style="width: ${percent}%"></div>
          </div>
          <span class="bar-percent">${percent}% of total</span>
        </li>`;
    })
    .join("");
}


function renderPanel() {
  if (currentView !== "book") return;

  const visible = getVisibleExpenses();

  // using .find() 
  const { heading } = bookInfo.find((book) => book.category === currentFilter);
  panelTitle.textContent = heading;

  list.innerHTML = renderItems(visible);
  total.textContent = formatMoney(calculateTotal(visible));
}

function renderAllPage() {
  if (currentView !== "all") return;

  // Using Spread operator
  const filterOptions = ["All", ...categories];
  allFilters.innerHTML = filterOptions
    .map((option) => {
      const isActive = option === allFilter;
      return `<button type="button" class="chip${isActive ? " active" : ""}" data-filter="${option}" aria-pressed="${isActive}">${option}</button>`;
    })
    .join("");

  // .filter() twice: first by category, then by the words typed in the search box
  const term = allSearchTerm.trim().toLowerCase();
  const visible = getExpensesFor(allFilter).filter((expense) =>
    expense.title.toLowerCase().includes(term)
  );

  allList.innerHTML = renderItems(visible);
  allTotal.textContent = formatMoney(calculateTotal(visible));
}

function render() {
  const onShelf = currentView === "home" || currentView === "book";

  container.hidden = !onShelf;
  container.classList.toggle("open", currentView === "book");
  detail.hidden = currentView !== "book";
  addView.hidden = currentView !== "add";
  allView.hidden = currentView !== "all";
  page.classList.toggle("book-open", currentView === "book");

  navButtons.forEach((btn) => {
    const activeName = currentView === "book" ? "home" : currentView;
    btn.classList.toggle("active", btn.dataset.view === activeName);
  });

  renderShelf();
  renderSummary();
  renderPanel();
  renderAllPage();
}



// ---------- Event listeners ----------
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentView = btn.dataset.view;
    if (currentView === "home") currentFilter = null;
    showError("");
    successBox.textContent = "";
    render();
  });
});


shelf.addEventListener("click", (event) => {
  const pick = event.target.closest(".pick");
  if (pick === null) return;

  currentFilter = pick.dataset.category;
  currentView = "book";
  successBox.textContent = "";
  render();
});


// ANONYMOUS CALLBACK FUNCTION 
backBtn.addEventListener("click", function () {
  const previous = currentFilter;
  currentFilter = null;
  currentView = "home";
  successBox.textContent = "";
  render();

  const pick = document.querySelector(`.pick[data-category="${previous}"]`);
  if (pick !== null) pick.focus();
});


addToBtn.addEventListener("click", () => {
  categoryInput.value = currentFilter;
  currentView = "add";
  showError("");
  successBox.textContent = "";
  render();
  titleInput.focus();
});

allFilters.addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (chip === null) return;

  allFilter = chip.dataset.filter;
  render();

  allFilters.querySelector(`[data-filter="${allFilter}"]`).focus();
});


allSearchEl.addEventListener("input", (event) => {
  allSearchTerm = event.target.value;
  render();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  successBox.textContent = "";

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value); 
  const category = categoryInput.value;

 
  if (title === "") {
    showError("Please enter a title for the expense.");
    return;
  }
  if (amountInput.value === "" || !Number.isFinite(amount)) {
    showError("Please enter a valid amount.");
    return;
  }
  if (amount <= 0) {
    showError("Amount must be greater than 0.");
    return;
  }

  showError("");

  const newExpense = { id: nextId, title, amount, category };
  nextId = nextId + 1;

  // Spread operator 
  expenses = [...expenses, newExpense];

  successBox.textContent = `Added "${title}" (${formatMoney(amount)}) to ${category}.`;
  form.reset();
  categoryInput.value = category;

  currentFilter = category;
  currentView = "book";
  render();
});

// ---------- Initial render ----------
render();
