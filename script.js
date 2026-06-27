/**
 * Cash-Flow: Salary & Expense Tracker Controller
 * Fulfills Sprint 2 Vanilla JavaScript Deliverables.
 */

// Application State Structure
let state = {
  salary: 0, // Always stored locally in Base Currency (INR)
  expenses: [], // Array of { id, name, amount (in INR), date }
  currency: 'INR', // Active display currency: 'INR' | 'USD'
  conversionRate: 0.012 // Cached rate for 1 INR to USD (approx 1 USD = 83.33 INR)
};

// DOM Node References
const salaryForm = document.getElementById('salaryForm');
const salaryInput = document.getElementById('salaryInput');
const salaryIconSymbol = document.getElementById('salaryIconSymbol');
const saveSalaryBtn = document.getElementById('saveSalaryBtn');

const expenseForm = document.getElementById('expenseForm');
const expenseNameInput = document.getElementById('expenseNameInput');
const expenseAmountInput = document.getElementById('expenseAmountInput');
const expenseIconSymbol = document.getElementById('expenseIconSymbol');

const valSalary = document.getElementById('valSalary');
const valExpenses = document.getElementById('valExpenses');
const valBalance = document.getElementById('valBalance');
const balanceCard = document.getElementById('balanceCard');

const currencyToggleBtn = document.getElementById('currencyToggleBtn');
const optINR = document.getElementById('optINR');
const optUSD = document.getElementById('optUSD');

const exportPdfBtn = document.getElementById('exportPdfBtn');
const clearAllExpensesBtn = document.getElementById('clearAllExpensesBtn');
const expenseListContainer = document.getElementById('expenseListContainer');
const emptyStatePlaceholder = document.getElementById('emptyStatePlaceholder');
const chartNoDataOverlay = document.getElementById('chartNoDataOverlay');
const thresholdAlertBanner = document.getElementById('thresholdAlertBanner');
const toastContainer = document.getElementById('toastContainer');

// LocalStorage Keys
const STATE_LOCAL_STORAGE_KEY = 'cashflow_dashboard_state';

// Initialize Chart Instance
let balanceChartInstance = null;

// ==========================================
// 1. Bootstrapping & Initializers
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
  loadStateFromLocalStorage();
  await setupCurrencyExchange();
  renderApp();
  setupEventListeners();
});

// Load state safely
function loadStateFromLocalStorage() {
  try {
    const rawState = localStorage.getItem(STATE_LOCAL_STORAGE_KEY);
    if (rawState) {
      const parsed = JSON.parse(rawState);
      if (parsed) {
        state.salary = Number(parsed.salary) || 0;
        state.expenses = Array.isArray(parsed.expenses) ? parsed.expenses : [];
        state.currency = parsed.currency === 'USD' ? 'USD' : 'INR';
        state.conversionRate = Number(parsed.conversionRate) || 0.012;
      }
    }
  } catch (err) {
    console.error('Failed to load state from localStorage', err);
    showToast('Error loading saved state.');
  }
}

// Sync state to local storage
function saveStateToLocalStorage() {
  try {
    localStorage.setItem(STATE_LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save state to localStorage', err);
    showToast('Error saving data to device.');
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Salary Form Submission
  salaryForm.addEventListener('submit', handleSalarySubmit);

  // Expense Form Submission
  expenseForm.addEventListener('submit', handleExpenseSubmit);

  // Currency Toggle Button
  currencyToggleBtn.addEventListener('click', handleCurrencyToggle);

  // PDF Export Action
  exportPdfBtn.addEventListener('click', handlePdfExport);

  // Clear All Action
  clearAllExpensesBtn.addEventListener('click', handleClearAll);

  // Real-time error state removal on focus/input
  [salaryInput, expenseNameInput, expenseAmountInput].forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('error');
    });
  });
}

// ==========================================
// 2. Formatting & Conversions
// ==========================================

// Helper to format currency numbers elegantly
function formatCurrencyValue(valueInBaseINR) {
  let displayValue = valueInBaseINR;
  if (state.currency === 'USD') {
    displayValue = valueInBaseINR * state.conversionRate;
  }

  const locale = state.currency === 'INR' ? 'en-IN' : 'en-US';
  const currencySymbol = state.currency === 'INR' ? 'INR' : 'USD';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencySymbol,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(displayValue);
}

// Initialize currency exchange parameters
async function setupCurrencyExchange() {
  // Fetch latest rate on startup
  await fetchUSDConversionRate();
}

// Fetch conversion rate from Frankfurter API
async function fetchUSDConversionRate() {
  try {
    const response = await fetch('https://api.frankfurter.app/latest?from=INR&to=USD');
    if (!response.ok) throw new Error('API responded with non-200 code');
    const data = await response.json();
    if (data && data.rates && data.rates.USD) {
      state.conversionRate = Number(data.rates.USD);
      console.log(`Fetched conversion rate: 1 INR = ${state.conversionRate} USD`);
    }
  } catch (err) {
    console.warn('Unable to reach currency converter API, using fallback rate.', err);
    // Keep standard fallback 0.012 if fetching fails
  }
}

// ==========================================
// 3. User Event Handlers
// ==========================================

// Salary Input Handler
function handleSalarySubmit(e) {
  e.preventDefault();
  const rawSalary = salaryInput.value.trim();

  // Validate empty/null
  if (!rawSalary) {
    highlightError(salaryInput, 'Salary amount is required.');
    return;
  }

  const salaryNum = parseFloat(rawSalary);

  // Validate negative/zero
  if (isNaN(salaryNum) || salaryNum <= 0) {
    highlightError(salaryInput, 'Salary must be a positive number.');
    return;
  }

  // Convert to Base Currency (INR) if active display is USD
  if (state.currency === 'USD') {
    state.salary = salaryNum / state.conversionRate;
  } else {
    state.salary = salaryNum;
  }

  saveStateToLocalStorage();
  renderApp();
  salaryInput.value = '';
  showToast('Salary updated successfully!');
}

// Expense Input Handler
function handleExpenseSubmit(e) {
  e.preventDefault();
  const name = expenseNameInput.value.trim();
  const rawAmount = expenseAmountInput.value.trim();

  let hasErrors = false;

  // Validate Expense Name
  if (!name) {
    highlightError(expenseNameInput, 'Expense name is required.');
    hasErrors = true;
  }

  // Validate Expense Amount
  if (!rawAmount) {
    highlightError(expenseAmountInput, 'Expense amount is required.');
    hasErrors = true;
  }

  const amountNum = parseFloat(rawAmount);
  if (rawAmount && (isNaN(amountNum) || amountNum <= 0)) {
    highlightError(expenseAmountInput, 'Expense amount must be positive.');
    hasErrors = true;
  }

  if (hasErrors) return;

  // Convert input value to base INR if currently in USD
  const amountInINR = state.currency === 'USD' ? (amountNum / state.conversionRate) : amountNum;

  // Add to expense list
  const newExpense = {
    id: 'exp_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: name,
    amount: amountInINR,
    date: new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  };

  state.expenses.unshift(newExpense);
  saveStateToLocalStorage();
  renderApp();

  // Clear inputs
  expenseNameInput.value = '';
  expenseAmountInput.value = '';
  showToast(`Logged "${name}" expense.`);
}

// Deletion Handler
function handleExpenseDelete(id) {
  const expenseIndex = state.expenses.findIndex(exp => exp.id === id);
  if (expenseIndex > -1) {
    const name = state.expenses[expenseIndex].name;
    state.expenses.splice(expenseIndex, 1);
    saveStateToLocalStorage();
    renderApp();
    showToast(`Removed "${name}" expense.`);
  }
}

// Currency Swapper Handler
async function handleCurrencyToggle() {
  const nextCurrency = state.currency === 'INR' ? 'USD' : 'INR';
  
  if (nextCurrency === 'USD') {
    currencyToggleBtn.classList.add('usd');
    optINR.classList.remove('active');
    optUSD.classList.add('active');
    
    // Fetch latest currency rates on demand
    await fetchUSDConversionRate();
  } else {
    currencyToggleBtn.classList.remove('usd');
    optINR.classList.add('active');
    optUSD.classList.remove('active');
  }

  state.currency = nextCurrency;
  
  // Update currency symbols on input labels
  const symbol = state.currency === 'INR' ? '₹' : '$';
  salaryIconSymbol.textContent = symbol;
  expenseIconSymbol.textContent = symbol;

  saveStateToLocalStorage();
  renderApp();
  showToast(`Switched currency display to ${nextCurrency}.`);
}

// Clear all records
function handleClearAll() {
  if (state.salary === 0 && state.expenses.length === 0) {
    showToast('Dashboard is already empty.');
    return;
  }

  if (confirm('Are you sure you want to clear all data? This deletes your salary, expense items, and local storage values.')) {
    state.salary = 0;
    state.expenses = [];
    saveStateToLocalStorage();
    renderApp();
    showToast('Dashboard reset successfully.');
  }
}

// ==========================================
// 4. Rendering & Visual State Engine
// ==========================================

function renderApp() {
  // 1. Math calculation
  const salaryVal = state.salary;
  const expensesVal = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  const balanceVal = salaryVal - expensesVal;

  // 2. Metrics Render
  valSalary.textContent = formatCurrencyValue(salaryVal);
  valExpenses.textContent = formatCurrencyValue(expensesVal);
  valBalance.textContent = formatCurrencyValue(balanceVal);

  // 3. Deletion and Threshold Banner Check
  if (salaryVal > 0 && balanceVal < (salaryVal * 0.10)) {
    balanceCard.classList.add('warning');
    thresholdAlertBanner.style.display = 'block';
  } else {
    balanceCard.classList.remove('warning');
    thresholdAlertBanner.style.display = 'none';
  }

  // 4. Expense History List Renderer
  renderExpenseHistoryList();

  // 5. Chart Visualization Renderer
  renderChart(expensesVal, Math.max(0, balanceVal));
}

// Dynamic Expense List populate
function renderExpenseHistoryList() {
  // Clear container
  expenseListContainer.innerHTML = '';

  if (state.expenses.length === 0) {
    expenseListContainer.appendChild(emptyStatePlaceholder);
    return;
  }

  state.expenses.forEach(item => {
    const itemNode = document.createElement('div');
    itemNode.className = 'expense-item';
    itemNode.innerHTML = `
      <div class="expense-detail">
        <div class="expense-avatar"><i class="fa-solid fa-receipt"></i></div>
        <div class="expense-info">
          <span class="expense-name">${escapeHTML(item.name)}</span>
          <span class="expense-date">${item.date}</span>
        </div>
      </div>
      <div class="expense-amt-action">
        <span class="expense-amount">${formatCurrencyValue(item.amount)}</span>
        <button class="delete-action-btn" data-id="${item.id}" title="Delete expense">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;

    // Add delete event listener explicitly to the button
    const deleteBtn = itemNode.querySelector('.delete-action-btn');
    deleteBtn.addEventListener('click', () => handleExpenseDelete(item.id));

    expenseListContainer.appendChild(itemNode);
  });
}

// Chart.js Canvas Draw
function renderChart(totalExpenses, remainingBalance) {
  const hasData = (state.salary > 0 || state.expenses.length > 0);

  if (!hasData) {
    chartNoDataOverlay.classList.remove('hidden');
    if (balanceChartInstance) {
      balanceChartInstance.destroy();
      balanceChartInstance = null;
    }
    return;
  }

  chartNoDataOverlay.classList.add('hidden');
  const ctx = document.getElementById('balanceChart').getContext('2d');

  // Chart configuration labels and datasets
  const labels = ['Remaining Balance', 'Spent Expenses'];
  const data = [remainingBalance, totalExpenses];
  
  // Dynamic warning color mapping
  const balanceColor = balanceCard.classList.contains('warning') ? '#f43f5e' : '#10b981';
  const backgroundColors = [balanceColor, '#8b5cf6'];
  const hoverBackgroundColors = [
    balanceCard.classList.contains('warning') ? '#fda4af' : '#34d399', 
    '#a78bfa'
  ];

  if (balanceChartInstance) {
    // If chart exists, destroy and recreate to ensure clean redraw and no overlay duplication
    balanceChartInstance.destroy();
  }

  balanceChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: backgroundColors,
        hoverBackgroundColor: hoverBackgroundColors,
        borderWidth: 2,
        borderColor: '#171c29',
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#9ca3af',
            font: {
              family: 'Plus Jakarta Sans',
              size: 11,
              weight: 'bold'
            },
            padding: 20
          }
        },
        tooltip: {
          backgroundColor: '#1e1b4b',
          titleColor: '#f3f4f6',
          bodyColor: '#f3f4f6',
          titleFont: { family: 'Outfit', weight: 'bold' },
          bodyFont: { family: 'Plus Jakarta Sans' },
          callbacks: {
            label: function(context) {
              const val = context.raw || 0;
              return ` ${context.label}: ${formatCurrencyValue(val)}`;
            }
          }
        }
      },
      cutout: '65%',
      animation: {
        animateScale: true,
        animateRotate: true
      }
    }
  });
}

// ==========================================
// 5. PDF Export Handler
// ==========================================
function handlePdfExport() {
  if (state.salary === 0 && state.expenses.length === 0) {
    showToast('Add income and expenses before exporting reports.');
    return;
  }

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const expensesVal = state.expenses.reduce((sum, item) => sum + item.amount, 0);
    const balanceVal = state.salary - expensesVal;

    // Report Header Styling
    doc.setFillColor(11, 15, 25);
    doc.rect(0, 0, 210, 45, 'F');

    // Title
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(16, 185, 129); // Emerald
    doc.text('CASH-FLOW', 15, 20);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(255, 255, 255);
    doc.text('STATEMENT', 70, 20);

    // Meta details
    doc.setFontSize(9);
    doc.setTextColor(156, 163, 175);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 30);
    doc.text(`Active Currency: ${state.currency}`, 15, 35);
    
    // Balance Warnings in Report Header
    if (state.salary > 0 && balanceVal < (state.salary * 0.1)) {
      doc.setTextColor(244, 63, 94);
      doc.text('WARNING: HIGH DEBT RATIO (>90% SPENT)', 130, 35);
    }

    // Summary Section
    doc.setTextColor(11, 15, 25);
    doc.setFontSize(14);
    doc.setFont('Helvetica', 'bold');
    doc.text('Financial Summary', 15, 55);

    // Dashboard Data Rows
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Total Monthly Salary:`, 15, 63);
    doc.setFont('Helvetica', 'bold');
    doc.text(formatCurrencyValue(state.salary), 70, 63);

    doc.setFont('Helvetica', 'normal');
    doc.text(`Total Logged Expenses:`, 15, 70);
    doc.setFont('Helvetica', 'bold');
    doc.text(formatCurrencyValue(expensesVal), 70, 70);

    doc.setFont('Helvetica', 'normal');
    doc.text(`Calculated Net Balance:`, 15, 77);
    doc.setFont('Helvetica', 'bold');
    if (balanceVal < 0) {
      doc.setTextColor(244, 63, 94); // Red warning color
    } else {
      doc.setTextColor(16, 185, 129);
    }
    doc.text(formatCurrencyValue(balanceVal), 70, 77);

    // Reset Color
    doc.setTextColor(0, 0, 0);

    // Expense History Section Table
    doc.setFontSize(14);
    doc.setFont('Helvetica', 'bold');
    doc.text('Expense Transactions List', 15, 92);

    const columns = ['#', 'Expense Name', 'Logged Date', 'Expense Amount'];
    const rows = state.expenses.map((exp, index) => [
      index + 1,
      exp.name,
      exp.date,
      formatCurrencyValue(exp.amount)
    ]);

    doc.autoTable({
      startY: 97,
      head: [columns],
      body: rows,
      theme: 'grid',
      headStyles: { 
        fillColor: [139, 92, 246], // Purple Header
        textColor: [255, 255, 255],
        fontStyle: 'bold' 
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { 
        font: 'Helvetica', 
        fontSize: 10,
        cellPadding: 3
      },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 80 },
        2: { cellWidth: 45 },
        3: { cellWidth: 40, halign: 'right' }
      }
    });

    // Save Statement File
    const timestampStr = new Date().toISOString().slice(0,10);
    doc.save(`CashFlow_Statement_${timestampStr}.pdf`);
    showToast('PDF Statement exported successfully!');
  } catch (err) {
    console.error('Failed to generate PDF:', err);
    showToast('Failed to export PDF statement.');
  }
}

// ==========================================
// 6. Utility Functions
// ==========================================

// Display dynamic toast alarms
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="fa-solid fa-circle-info"></i>
    <span class="toast-message">${escapeHTML(message)}</span>
  `;

  toastContainer.appendChild(toast);

  // Start hide sequence after 2.7s
  setTimeout(() => {
    toast.classList.add('hide');
    // Remove element entirely once animation completes
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 2700);
}

// Highlight Form inputs with errors
function highlightError(inputElement, msg) {
  inputElement.classList.add('error');
  // Shake effect helper
  inputElement.style.animation = 'none';
  setTimeout(() => {
    inputElement.style.animation = '';
  }, 10);
  
  showToast(msg);
}

// HTML XSS escaping utility
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
