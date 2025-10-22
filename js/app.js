// Aplicación Principal - ON AGENDAR
class OnAgendarApp {
    constructor() {
        this.currentUser = auth ? auth.getCurrentUser() : null;
        this.currentTab = 'dashboard';
        this.init();
    }

    init() {
        console.log('🚀 ON AGENDAR App iniciando...');
        
        // Verificar autenticación
        if (!auth || !auth.isAuthenticated()) {
            console.log('❌ No autenticado, redirigiendo...');
            window.location.href = 'login.html';
            return;
        }

        console.log('✅ Usuario autenticado:', this.currentUser);
        
        // Inicializar componentes
        this.initNavigation();
        this.initModals();
        this.initDashboard();
        
        // Inicializar módulos
        this.initModules();
        
        // Cargar datos iniciales
        this.loadInitialData();
    }

    initNavigation() {
        console.log('📍 Inicializando navegación...');
        
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href').substring(1);
                this.showTab(target);
            });
        });

        // Activar pestaña por defecto
        this.showTab('dashboard');
    }

    showTab(tabName) {
        console.log('🔄 Cambiando a pestaña:', tabName);
        
        // Ocultar todas las pestañas
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Remover active de todos los links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Mostrar pestaña seleccionada
        const targetTab = document.getElementById(tabName);
        if (targetTab) {
            targetTab.classList.add('active');
        }
        
        // Activar link seleccionado
        const targetLink = document.querySelector(`[href="#${tabName}"]`);
        if (targetLink) {
            targetLink.classList.add('active');
        }
        
        this.currentTab = tabName;
        
        // Cargar datos específicos de la pestaña
        this.loadTabData(tabName);
    }

    initModals() {
        console.log('🪟 Inicializando modales...');
        
        // Cerrar modales al hacer clic en X
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        // Cerrar modales al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeAllModals();
            }
        });

        // Botones de cancelar en formularios
        document.getElementById('cancelEvent')?.addEventListener('click', () => {
            document.getElementById('eventModal').style.display = 'none';
        });
        
        document.getElementById('cancelTransaction')?.addEventListener('click', () => {
            document.getElementById('transactionModal').style.display = 'none';
        });
        
        document.getElementById('cancelPurchase')?.addEventListener('click', () => {
            document.getElementById('purchaseModal').style.display = 'none';
        });
        
        document.getElementById('cancelNote')?.addEventListener('click', () => {
            document.getElementById('noteModal').style.display = 'none';
        });

        // Botones de agregar
        document.getElementById('addEventBtn')?.addEventListener('click', () => {
            document.getElementById('eventModal').style.display = 'block';
            document.getElementById('eventDate').value = new Date().toISOString().split('T')[0];
        });

        document.getElementById('addTransactionBtn')?.addEventListener('click', () => {
            document.getElementById('transactionModal').style.display = 'block';
            document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
        });

        document.getElementById('addPurchaseBtn')?.addEventListener('click', () => {
            document.getElementById('purchaseModal').style.display = 'block';
        });

        document.getElementById('addNoteBtn')?.addEventListener('click', () => {
            document.getElementById('noteModal').style.display = 'block';
        });

        // Formularios
        document.getElementById('eventForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (window.calendar) calendar.saveEvent();
        });

        document.getElementById('transactionForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (window.finances) finances.saveTransaction();
        });

        document.getElementById('purchaseForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (window.purchases) purchases.savePurchase();
        });

        document.getElementById('noteForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (window.notes) notes.saveNote();
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }

    initDashboard() {
        console.log('📊 Inicializando dashboard...');
        // El dashboard se actualiza automáticamente al cargar datos
    }

    initModules() {
        console.log('🔧 Inicializando módulos...');
        
        // Inicializar módulos
        window.calendar = new CalendarManager();
        window.finances = new FinanceManager();
        window.purchases = new PurchaseManager();
        window.notes = new NotesManager();
    }

    loadInitialData() {
        console.log('📥 Cargando datos iniciales...');
        
        // Actualizar UI del usuario
        this.updateUserUI();
        
        // Cargar datos del dashboard
        this.loadDashboardData();
    }

    updateUserUI() {
        if (this.currentUser && document.getElementById('username')) {
            document.getElementById('username').textContent = this.currentUser.username;
        }
    }

    loadTabData(tabName) {
        console.log('📋 Cargando datos para pestaña:', tabName);
        
        switch(tabName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'calendar':
                if (window.calendar) calendar.loadEvents();
                break;
            case 'finances':
                if (window.finances) finances.loadTransactions();
                break;
            case 'purchases':
                if (window.purchases) purchases.loadPurchases();
                break;
            case 'notes':
                if (window.notes) notes.loadNotes();
                break;
        }
    }

    loadDashboardData() {
        console.log('📈 Cargando datos del dashboard...');
        
        // Actualizar estadísticas
        this.updateDashboardStats();
        this.loadRecentEvents();
        this.loadFinancialSummary();
    }

    updateDashboardStats() {
        const userData = this.getUserData();
        
        // Actualizar estadísticas
        document.getElementById('statEvents').textContent = userData.events?.length || 0;
        document.getElementById('statBalance').textContent = this.formatCurrency(this.calculateBalance(userData));
        document.getElementById('statPurchases').textContent = userData.purchases?.filter(p => !p.completed).length || 0;
        document.getElementById('statNotes').textContent = userData.notes?.length || 0;
    }

    loadRecentEvents() {
        const userData = this.getUserData();
        const events = userData.events || [];
        const upcomingEvents = events
            .filter(event => new Date(event.date) >= new Date())
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 3);

        const container = document.getElementById('dashboardEvents');
        
        if (upcomingEvents.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <p>No hay eventos próximos</p>
                </div>
            `;
            return;
        }

        container.innerHTML = upcomingEvents.map(event => `
            <div class="event-item">
                <div>
                    <strong>${event.title}</strong>
                    <div class="event-date">${this.formatDate(event.date)}</div>
                    <div class="event-type">${this.getEventTypeText(event.type)}</div>
                </div>
            </div>
        `).join('');
    }

    loadFinancialSummary() {
        const userData = this.getUserData();
        const transactions = userData.transactions || [];
        
        const income = transactions.filter(t => t.type === 'ingreso').reduce((sum, t) => sum + t.amount, 0);
        const expenses = transactions.filter(t => t.type === 'gasto').reduce((sum, t) => sum + t.amount, 0);
        const balance = income - expenses;

        const container = document.getElementById('dashboardFinances');
        
        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-pie"></i>
                    <p>No hay datos financieros</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="finance-summary-mini">
                <div class="finance-item">
                    <span>Ingresos:</span>
                    <span class="income">${this.formatCurrency(income)}</span>
                </div>
                <div class="finance-item">
                    <span>Gastos:</span>
                    <span class="expense">${this.formatCurrency(expenses)}</span>
                </div>
                <div class="finance-item">
                    <span>Balance:</span>
                    <span class="balance">${this.formatCurrency(balance)}</span>
                </div>
            </div>
        `;
    }

    // Utility functions
    getUserData() {
        if (!this.currentUser) {
            return { events: [], transactions: [], purchases: [], notes: [] };
        }
        
        return JSON.parse(localStorage.getItem(`onAgendarData_${this.currentUser.id}`)) || {
            events: [],
            transactions: [],
            purchases: [],
            notes: []
        };
    }

    saveUserData(data) {
        if (!this.currentUser) return;
        localStorage.setItem(`onAgendarData_${this.currentUser.id}`, JSON.stringify(data));
    }

    calculateBalance(userData) {
        const transactions = userData.transactions || [];
        const income = transactions.filter(t => t.type === 'ingreso').reduce((sum, t) => sum + t.amount, 0);
        const expenses = transactions.filter(t => t.type === 'gasto').reduce((sum, t) => sum + t.amount, 0);
        return income - expenses;
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    getEventTypeText(type) {
        const types = {
            'reunion': 'Reunión',
            'cumpleanos': 'Cumpleaños',
            'recordatorio': 'Recordatorio',
            'conferencia': 'Conferencia',
            'entrevista': 'Entrevista'
        };
        return types[type] || type;
    }

    showAlert(message, type = 'info') {
        auth.showAlert(message, type);
    }
}

// Hacer la función showTab global para que pueda ser llamada desde HTML
window.showTab = (tabName) => {
    if (window.mainApp) {
        window.mainApp.showTab(tabName);
    }
};

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Pequeño delay para asegurar que auth esté inicializado
    setTimeout(() => {
        window.mainApp = new OnAgendarApp();
    }, 100);
});