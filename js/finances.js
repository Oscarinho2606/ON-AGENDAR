// Gestor de Finanzas - ON AGENDAR
class FinanceManager {
    constructor() {
        this.transactions = [];
        this.init();
    }

    init() {
        console.log('💰 Inicializando gestor de finanzas...');
        this.loadTransactions();
    }

    saveTransaction() {
        const type = document.getElementById('transactionType').value;
        const amount = parseFloat(document.getElementById('transactionAmount').value);
        const category = document.getElementById('transactionCategory').value;
        const description = document.getElementById('transactionDescription').value.trim();
        const date = document.getElementById('transactionDate').value;

        if (!amount || amount <= 0 || !description || !date) {
            mainApp.showAlert('❌ Por favor completa todos los campos correctamente', 'error');
            return;
        }

        const transaction = {
            id: Date.now().toString(),
            type,
            amount,
            category,
            description,
            date,
            createdAt: new Date().toISOString(),
            createdBy: mainApp.currentUser.username
        };
        
        // Guardar en datos del usuario
        const userData = mainApp.getUserData();
        userData.transactions = userData.transactions || [];
        userData.transactions.push(transaction);
        mainApp.saveUserData(userData);
        
        // Actualizar UI
        this.loadTransactions();
        
        // Cerrar modal
        document.getElementById('transactionModal').style.display = 'none';
        
        mainApp.showAlert('✅ Transacción registrada exitosamente', 'success');
    }

    loadTransactions() {
        const userData = mainApp.getUserData();
        this.transactions = userData.transactions || [];
        
        this.updateSummary();
        this.renderTransactions();
        this.renderFinanceChart();
        mainApp.updateDashboardStats(); // Actualizar estadísticas del dashboard
    }

    updateSummary() {
        const income = this.transactions
            .filter(t => t.type === 'ingreso')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const expenses = this.transactions
            .filter(t => t.type === 'gasto')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const balance = income - expenses;
        
        document.getElementById('totalIncome').textContent = mainApp.formatCurrency(income);
        document.getElementById('totalExpenses').textContent = mainApp.formatCurrency(expenses);
        document.getElementById('totalBalance').textContent = mainApp.formatCurrency(balance);
        
        // Actualizar disponible para compras
        if (window.purchases) {
            purchases.updateAvailableAmount(balance);
        }
    }

    renderTransactions() {
        const container = document.getElementById('transactionsList');
        
        // Ordenar transacciones por fecha (más recientes primero)
        const sortedTransactions = [...this.transactions].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        ).slice(0, 10); // Mostrar últimas 10 transacciones
        
        if (sortedTransactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No hay transacciones registradas</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = sortedTransactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <strong>${transaction.description}</strong>
                    <div class="transaction-meta">
                        <span class="transaction-category">${this.getCategoryText(transaction.category)}</span>
                        <span class="transaction-date">${mainApp.formatDate(transaction.date)}</span>
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'ingreso' ? '+' : '-'}${mainApp.formatCurrency(transaction.amount)}
                </div>
            </div>
        `).join('');
    }

    renderFinanceChart() {
        const container = document.getElementById('financeChart');
        const transactions = this.transactions;
        
        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-pie"></i>
                    <p>No hay datos para mostrar</p>
                </div>
            `;
            return;
        }

        // Agrupar por categoría
        const incomeByCategory = this.groupByCategory(transactions.filter(t => t.type === 'ingreso'));
        const expensesByCategory = this.groupByCategory(transactions.filter(t => t.type === 'gasto'));

        container.innerHTML = `
            <div class="chart-container">
                <div class="chart-section">
                    <h4>Ingresos por Categoría</h4>
                    ${this.renderCategoryChart(incomeByCategory, 'success')}
                </div>
                <div class="chart-section">
                    <h4>Gastos por Categoría</h4>
                    ${this.renderCategoryChart(expensesByCategory, 'danger')}
                </div>
            </div>
        `;
    }

    groupByCategory(transactions) {
        const groups = {};
        transactions.forEach(transaction => {
            if (!groups[transaction.category]) {
                groups[transaction.category] = 0;
            }
            groups[transaction.category] += transaction.amount;
        });
        return groups;
    }

    renderCategoryChart(data, colorClass) {
        const total = Object.values(data).reduce((sum, amount) => sum + amount, 0);
        
        if (total === 0) {
            return '<p class="no-data">No hay datos</p>';
        }

        return Object.entries(data).map(([category, amount]) => {
            const percentage = ((amount / total) * 100).toFixed(1);
            return `
                <div class="chart-item">
                    <div class="chart-bar">
                        <div class="chart-fill ${colorClass}" style="width: ${percentage}%"></div>
                    </div>
                    <div class="chart-label">
                        <span>${this.getCategoryText(category)}</span>
                        <span>${mainApp.formatCurrency(amount)} (${percentage}%)</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    getCategoryText(category) {
        const categories = {
            'salario': 'Salario',
            'ventas': 'Ventas',
            'inversiones': 'Inversiones',
            'freelance': 'Freelance',
            'alquiler': 'Alquiler',
            'comida': 'Alimentación',
            'transporte': 'Transporte',
            'entretenimiento': 'Entretenimiento',
            'servicios': 'Servicios',
            'otros': 'Otros'
        };
        return categories[category] || category;
    }

    getMonthlySummary() {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const monthlyTransactions = this.transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate.getMonth() === currentMonth && 
                   transactionDate.getFullYear() === currentYear;
        });
        
        const income = monthlyTransactions.filter(t => t.type === 'ingreso').reduce((sum, t) => sum + t.amount, 0);
        const expenses = monthlyTransactions.filter(t => t.type === 'gasto').reduce((sum, t) => sum + t.amount, 0);
        
        return { income, expenses, balance: income - expenses };
    }
}