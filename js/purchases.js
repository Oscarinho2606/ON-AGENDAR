// Gestor de Compras - ON AGENDAR
class PurchaseManager {
    constructor() {
        this.purchases = [];
        this.availableAmount = 0;
        this.init();
    }

    init() {
        console.log('🛒 Inicializando gestor de compras...');
        this.loadPurchases();
    }

    savePurchase() {
        const item = document.getElementById('purchaseItem').value.trim();
        const price = parseFloat(document.getElementById('purchasePrice').value);
        const priority = document.getElementById('purchasePriority').value;
        const category = document.getElementById('purchaseCategory').value;
        const notes = document.getElementById('purchaseNotes').value.trim();

        if (!item || !price || price <= 0) {
            mainApp.showAlert('❌ Por favor completa los campos obligatorios correctamente', 'error');
            return;
        }

        const purchase = {
            id: Date.now().toString(),
            item,
            price,
            priority,
            category,
            notes,
            createdAt: new Date().toISOString(),
            completed: false,
            createdBy: mainApp.currentUser.username
        };
        
        // Guardar en datos del usuario
        const userData = mainApp.getUserData();
        userData.purchases = userData.purchases || [];
        userData.purchases.push(purchase);
        mainApp.saveUserData(userData);
        
        // Actualizar UI
        this.loadPurchases();
        
        // Cerrar modal
        document.getElementById('purchaseModal').style.display = 'none';
        
        mainApp.showAlert('✅ Compra futura agregada a la lista', 'success');
    }

    loadPurchases() {
        const userData = mainApp.getUserData();
        this.purchases = userData.purchases || [];
        
        this.renderPurchases();
        this.updatePurchaseStats();
        mainApp.updateDashboardStats(); // Actualizar estadísticas del dashboard
    }

    updateAvailableAmount(balance) {
        this.availableAmount = Math.max(0, balance);
        document.getElementById('availableForPurchases').textContent = mainApp.formatCurrency(this.availableAmount);
    }

    updatePurchaseStats() {
        const pending = this.purchases.filter(p => !p.completed).length;
        const completed = this.purchases.filter(p => p.completed).length;
        
        document.getElementById('pendingPurchases').textContent = pending;
        document.getElementById('completedPurchases').textContent = completed;
    }

    renderPurchases() {
        const container = document.getElementById('purchasesList');
        
        // Ordenar compras por prioridad y fecha de creación
        const sortedPurchases = [...this.purchases].sort((a, b) => {
            const priorityOrder = { critica: 0, alta: 1, media: 2, baja: 3 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        if (sortedPurchases.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-basket"></i>
                    <p>No hay compras planificadas</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = sortedPurchases.map(purchase => {
            const canAfford = this.availableAmount >= purchase.price;
            const statusClass = canAfford ? 'can-afford' : 'cannot-afford';
            const priorityClass = `priority-${purchase.priority}`;
            
            return `
                <div class="purchase-item ${purchase.completed ? 'completed' : ''}">
                    <div class="purchase-info">
                        <div class="purchase-header">
                            <strong>${purchase.item}</strong>
                            <span class="purchase-price ${statusClass}">${mainApp.formatCurrency(purchase.price)}</span>
                        </div>
                        <div class="purchase-meta">
                            <span class="purchase-priority ${priorityClass}">
                                <i class="fas fa-flag"></i> ${this.getPriorityText(purchase.priority)}
                            </span>
                            <span class="purchase-category">${this.getCategoryText(purchase.category)}</span>
                            <span class="purchase-date">${mainApp.formatDate(purchase.createdAt)}</span>
                        </div>
                        ${purchase.notes ? `<div class="purchase-notes">${purchase.notes}</div>` : ''}
                        ${!canAfford && !purchase.completed ? `
                            <div class="purchase-warning">
                                <i class="fas fa-exclamation-triangle"></i>
                                Presupuesto insuficiente
                            </div>
                        ` : ''}
                    </div>
                    <div class="purchase-actions">
                        <button class="btn ${purchase.completed ? 'btn-warning' : 'btn-success'} btn-sm" 
                                onclick="purchases.togglePurchase('${purchase.id}')">
                            <i class="fas ${purchase.completed ? 'fa-undo' : 'fa-check'}"></i>
                            ${purchase.completed ? 'Reactivar' : 'Comprar'}
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="purchases.deletePurchase('${purchase.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    togglePurchase(purchaseId) {
        const userData = mainApp.getUserData();
        const purchase = userData.purchases.find(p => p.id === purchaseId);
        
        if (purchase) {
            purchase.completed = !purchase.completed;
            purchase.completedAt = purchase.completed ? new Date().toISOString() : null;
            mainApp.saveUserData(userData);
            
            this.loadPurchases();
            
            const message = purchase.completed ? '✅ Compra marcada como realizada' : '🔄 Compra reactivada';
            mainApp.showAlert(message, 'success');
        }
    }

    deletePurchase(purchaseId) {
        if (confirm('¿Estás seguro de que quieres eliminar esta compra futura?')) {
            const userData = mainApp.getUserData();
            userData.purchases = userData.purchases.filter(purchase => purchase.id !== purchaseId);
            mainApp.saveUserData(userData);
            
            this.loadPurchases();
            mainApp.showAlert('✅ Compra eliminada de la lista', 'success');
        }
    }

    getPriorityText(priority) {
        const priorities = {
            'baja': 'Baja',
            'media': 'Media',
            'alta': 'Alta',
            'critica': 'Crítica'
        };
        return priorities[priority] || priority;
    }

    getCategoryText(category) {
        const categories = {
            'tecnologia': 'Tecnología',
            'oficina': 'Oficina',
            'equipo': 'Equipo',
            'software': 'Software',
            'servicios': 'Servicios',
            'otros': 'Otros'
        };
        return categories[category] || category;
    }

    getTotalPendingAmount() {
        return this.purchases
            .filter(p => !p.completed)
            .reduce((sum, p) => sum + p.price, 0);
    }

    getAffordablePurchases() {
        return this.purchases
            .filter(p => !p.completed && p.price <= this.availableAmount)
            .sort((a, b) => a.price - b.price);
    }
}