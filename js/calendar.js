// Gestor de Calendario - ON AGENDAR
class CalendarManager {
    constructor() {
        this.currentDate = new Date();
        this.events = [];
        this.init();
    }

    init() {
        console.log('📅 Inicializando gestor de calendario...');
        console.log('Usuario actual:', mainApp?.currentUser);
        
        this.setupEventListeners();
        this.loadEvents();
        this.renderCalendar();
    }

    setupEventListeners() {
        // Navegación del calendario
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });

        // Botón agregar evento
        document.getElementById('addEventBtn').addEventListener('click', () => {
            this.showEventModal();
        });

        // Formulario de evento
        document.getElementById('eventForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEvent();
        });

        // Establecer fecha por defecto al hoy
        if (document.getElementById('eventDate')) {
            document.getElementById('eventDate').value = new Date().toISOString().split('T')[0];
        }
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        console.log(`📆 Renderizando calendario: ${month + 1}/${year}`);
        
        // Actualizar encabezado del mes
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                           'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
        
        // Obtener primer día del mes y número de días
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();
        
        // Grid del calendario
        const calendarGrid = document.getElementById('calendarGrid');
        if (!calendarGrid) {
            console.error('❌ No se encontró el elemento calendarGrid');
            return;
        }
        
        calendarGrid.innerHTML = '';
        
        // Encabezados de días
        const dayHeaders = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        dayHeaders.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day header';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        });
        
        // Días del mes anterior
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startingDay - 1; i >= 0; i--) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day other-month';
            dayElement.textContent = prevMonthLastDay - i;
            calendarGrid.appendChild(dayElement);
        }
        
        // Días del mes actual
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            
            const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dayElement.dataset.date = dateString;
            
            // Verificar si es hoy
            if (dateString === todayString) {
                dayElement.classList.add('today');
            }
            
            // Verificar eventos
            const eventsOnDay = this.getEventsForDate(dateString);
            if (eventsOnDay.length > 0) {
                dayElement.classList.add('has-events');
                
                // Agregar tooltip con eventos del día
                const eventTitles = eventsOnDay.map(event => `• ${event.title}`).join('\n');
                dayElement.title = `Eventos:\n${eventTitles}`;
                
                // Agregar contador de eventos
                const eventCount = document.createElement('div');
                eventCount.className = 'event-count';
                eventCount.textContent = eventsOnDay.length;
                eventCount.style.cssText = `
                    position: absolute;
                    top: 2px;
                    right: 2px;
                    background: #e74c3c;
                    color: white;
                    border-radius: 50%;
                    width: 18px;
                    height: 18px;
                    font-size: 0.7rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                `;
                dayElement.style.position = 'relative';
                dayElement.appendChild(eventCount);
            }
            
            // Agregar evento de clic
            dayElement.addEventListener('click', () => {
                this.showEventModal(dateString);
            });
            
            calendarGrid.appendChild(dayElement);
        }
        
        // Días del próximo mes
        const totalCells = 42; // 6 filas de 7 días
        const remainingCells = totalCells - (startingDay + daysInMonth);
        for (let day = 1; day <= remainingCells; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day other-month';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        }
        
        console.log('✅ Calendario renderizado correctamente');
    }

    hasEventsOnDate(date) {
        return this.events.some(event => event.date === date);
    }

    showEventModal(date = '') {
        const modal = document.getElementById('eventModal');
        if (!modal) {
            console.error('❌ No se encontró el modal de eventos');
            return;
        }
        
        if (date) {
            document.getElementById('eventDate').value = date;
        } else {
            document.getElementById('eventDate').value = new Date().toISOString().split('T')[0];
        }
        
        // Reiniciar formulario
        document.getElementById('eventForm').reset();
        modal.style.display = 'block';
        
        console.log('📝 Mostrando modal para fecha:', date);
    }

    saveEvent() {
        const title = document.getElementById('eventTitle').value.trim();
        const type = document.getElementById('eventType').value;
        const date = document.getElementById('eventDate').value;
        const description = document.getElementById('eventDescription').value.trim();

        console.log('💾 Intentando guardar evento:', { title, type, date, description });

        if (!title || !date) {
            this.showAlert('❌ Por favor completa los campos obligatorios', 'error');
            return;
        }

        const event = {
            id: 'event_' + Date.now().toString(),
            title,
            type,
            date,
            description,
            createdAt: new Date().toISOString(),
            createdBy: mainApp.currentUser?.username || 'Usuario'
        };
        
        console.log('📝 Nuevo evento creado:', event);
        
        // Guardar en datos del usuario
        const userData = this.getUserData();
        userData.events = userData.events || [];
        userData.events.push(event);
        
        console.log('💾 Guardando en localStorage...');
        this.saveUserData(userData);
        
        // Actualizar UI
        this.loadEvents();
        this.renderCalendar(); // ¡IMPORTANTE! Volver a renderizar el calendario
        
        // Cerrar modal
        document.getElementById('eventModal').style.display = 'none';
        
        this.showAlert('✅ Evento guardado exitosamente', 'success');
        console.log('🎉 Evento guardado correctamente');
    }

    loadEvents() {
        const userData = this.getUserData();
        this.events = userData.events || [];
        console.log('📥 Eventos cargados:', this.events.length, 'eventos');
        
        this.renderUpcomingEvents();
        
        // Actualizar estadísticas del dashboard si existe
        if (window.mainApp && mainApp.updateDashboardStats) {
            mainApp.updateDashboardStats();
        }
    }

    renderUpcomingEvents() {
        const container = document.getElementById('upcomingEvents');
        if (!container) {
            console.log('ℹ️ Contenedor de próximos eventos no encontrado (probablemente no está en esta pestaña)');
            return;
        }
        
        // Ordenar eventos por fecha
        const sortedEvents = [...this.events].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Obtener próximos 5 eventos
        const today = new Date().toISOString().split('T')[0];
        const upcomingEvents = sortedEvents.filter(event => event.date >= today).slice(0, 5);
        
        console.log('📋 Próximos eventos:', upcomingEvents.length);
        
        if (upcomingEvents.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-day"></i>
                    <p>No hay eventos programados</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = upcomingEvents.map(event => `
            <div class="event-item">
                <div class="event-content">
                    <strong>${event.title}</strong>
                    <div class="event-date">${this.formatDate(event.date)}</div>
                    <div class="event-type ${event.type}">${this.getEventTypeText(event.type)}</div>
                    ${event.description ? `<div class="event-description">${event.description}</div>` : ''}
                </div>
                <div class="event-actions">
                    <button class="btn btn-danger btn-sm" onclick="calendar.deleteEvent('${event.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    deleteEvent(eventId) {
        if (confirm('¿Estás seguro de que quieres eliminar este evento?')) {
            const userData = this.getUserData();
            const initialLength = userData.events.length;
            userData.events = userData.events.filter(event => event.id !== eventId);
            
            if (userData.events.length < initialLength) {
                this.saveUserData(userData);
                this.loadEvents();
                this.renderCalendar();
                this.showAlert('✅ Evento eliminado', 'success');
            } else {
                this.showAlert('❌ No se pudo eliminar el evento', 'error');
            }
        }
    }

    getEventsForDate(date) {
        return this.events.filter(event => event.date === date);
    }

    // Utility functions
    getUserData() {
        if (!mainApp?.currentUser) {
            console.warn('⚠️ No hay usuario actual, usando datos temporales');
            return { events: [], transactions: [], purchases: [], notes: [] };
        }
        
        const userData = JSON.parse(localStorage.getItem(`onAgendarData_${mainApp.currentUser.id}`)) || {
            events: [],
            transactions: [],
            purchases: [],
            notes: []
        };
        
        console.log('📊 Datos del usuario obtenidos:', Object.keys(userData).map(key => `${key}: ${userData[key]?.length || 0}`).join(', '));
        return userData;
    }

    saveUserData(data) {
        if (!mainApp?.currentUser) {
            console.error('❌ No hay usuario actual, no se pueden guardar datos');
            return;
        }
        
        console.log('💾 Guardando datos para usuario:', mainApp.currentUser.username);
        localStorage.setItem(`onAgendarData_${mainApp.currentUser.id}`, JSON.stringify(data));
        console.log('✅ Datos guardados en localStorage');
    }

    formatDate(dateString) {
        try {
            return new Date(dateString).toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            console.error('❌ Error formateando fecha:', error);
            return dateString;
        }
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
        // Usar el sistema de alertas de auth si está disponible
        if (window.auth && auth.showAlert) {
            auth.showAlert(message, type);
        } else {
            // Alert simple como fallback
            alert(message);
        }
    }

    // Método para debug
    debugEvents() {
        console.log('🐛 DEBUG - Eventos actuales:', this.events);
        console.log('🐛 DEBUG - Datos en localStorage:', this.getUserData());
        console.log('🐛 DEBUG - Usuario actual:', mainApp?.currentUser);
    }
}

// Inicializar el calendario cuando se cargue la pestaña
console.log('📅 Calendar Manager cargado, listo para inicializar');

// Agregar función global para debug
window.debugCalendar = function() {
    if (window.calendar) {
        calendar.debugEvents();
    } else {
        console.log('❌ Calendar no está inicializado');
    }
};