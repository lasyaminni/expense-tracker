document.addEventListener('DOMContentLoaded', () => {
    const expenseForm = document.getElementById('expense-form');
    const expenseNameInput = document.getElementById('expense-name');
    const expenseAmountInput = document.getElementById('expense-amount');
    const expenseList = document.getElementById('expense-list');
    const totalExpensesEl = document.getElementById('total-expenses');

    // Load expenses from local storage or set to empty array
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    // Initialize the app
    function init() {
        renderExpenses();
        updateTotal();
    }

    // Format money
    function formatMoney(number) {
        return '$' + number.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    }

    // Generate random ID
    function generateID() {
        return Math.floor(Math.random() * 1000000000).toString();
    }

    // Add new expense
    function addExpense(e) {
        e.preventDefault();

        const name = expenseNameInput.value.trim();
        const amount = parseFloat(expenseAmountInput.value);

        if (name === '' || isNaN(amount) || amount <= 0) {
            alert('Please enter a valid name and amount.');
            return;
        }

        const expense = {
            id: generateID(),
            name,
            amount
        };

        expenses.push(expense);
        
        updateLocalStorage();
        renderExpenses();
        updateTotal();

        expenseNameInput.value = '';
        expenseAmountInput.value = '';
        expenseNameInput.focus();
    }

    // Delete expense
    function deleteExpense(id) {
        expenses = expenses.filter(expense => expense.id !== id);
        
        updateLocalStorage();
        renderExpenses();
        updateTotal();
    }

    // Assign delete expense function to window so it can be called from inline HTML
    window.deleteExpense = deleteExpense;

    // Render expense list to DOM
    function renderExpenses() {
        expenseList.innerHTML = '';

        if (expenses.length === 0) {
            expenseList.innerHTML = '<p class="empty-state">No expenses added yet.</p>';
            return;
        }

        expenses.forEach(expense => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="expense-info">
                    <span class="expense-name">${escapeHTML(expense.name)}</span>
                    <span class="expense-amount">${formatMoney(expense.amount)}</span>
                </div>
                <button class="delete-btn" onclick="deleteExpense('${expense.id}')" aria-label="Delete expense" title="Delete">
                    &times;
                </button>
            `;
            expenseList.appendChild(li);
        });
    }

    // Update total expenses
    function updateTotal() {
        const total = expenses.reduce((acc, expense) => acc + expense.amount, 0);
        totalExpensesEl.innerText = formatMoney(total);
    }

    // Update local storage
    function updateLocalStorage() {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    }

    // Utility to prevent XSS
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

    // Event Listeners
    expenseForm.addEventListener('submit', addExpense);

    // Initial render
    init();
});
