// Gestor de Notas - ON AGENDAR
class NotesManager {
    constructor() {
        this.notes = [];
        this.init();
    }

    init() {
        console.log('📝 Inicializando gestor de notas...');
        this.loadNotes();
    }

    saveNote() {
        const form = document.getElementById('noteForm');
        const editingId = form.dataset.editingId;
        
        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();
        const category = document.getElementById('noteCategory').value;
        const color = document.getElementById('noteColor').value;

        if (!title || !content) {
            mainApp.showAlert('❌ Por favor completa el título y contenido de la nota', 'error');
            return;
        }

        const note = {
            id: editingId || Date.now().toString(),
            title,
            content,
            category,
            color,
            createdAt: editingId ? this.notes.find(n => n.id === editingId).createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: mainApp.currentUser.username
        };
        
        // Guardar en datos del usuario
        const userData = mainApp.getUserData();
        userData.notes = userData.notes || [];
        
        if (editingId) {
            // Actualizar nota existente
            const index = userData.notes.findIndex(n => n.id === editingId);
            if (index !== -1) {
                userData.notes[index] = note;
            }
        } else {
            // Agregar nueva nota
            userData.notes.push(note);
        }
        
        mainApp.saveUserData(userData);
        
        // Actualizar UI
        this.loadNotes();
        
        // Cerrar modal
        document.getElementById('noteModal').style.display = 'none';
        
        mainApp.showAlert(editingId ? '✅ Nota actualizada exitosamente' : '✅ Nota creada exitosamente', 'success');
    }

    loadNotes() {
        const userData = mainApp.getUserData();
        this.notes = userData.notes || [];
        
        this.renderNotes();
        mainApp.updateDashboardStats(); // Actualizar estadísticas del dashboard
    }

    renderNotes() {
        const container = document.getElementById('notesGrid');
        
        // Ordenar notas por fecha de actualización (más recientes primero)
        const sortedNotes = [...this.notes].sort((a, b) => 
            new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        
        if (sortedNotes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-edit"></i>
                    <p>No hay notas creadas</p>
                    <small>Crea tu primera nota para comenzar</small>
                </div>
            `;
            return;
        }
        
        container.innerHTML = sortedNotes.map(note => {
            // Truncar contenido para vista previa
            const truncatedContent = note.content.length > 150 
                ? note.content.substring(0, 150) + '...' 
                : note.content;
            
            return `
                <div class="note-item" style="background-color: ${note.color}; border-left-color: ${this.getCategoryColor(note.category)}">
                    <div class="note-header">
                        <div class="note-title">${note.title}</div>
                        <div class="note-category">${this.getCategoryText(note.category)}</div>
                    </div>
                    <div class="note-content">${truncatedContent}</div>
                    <div class="note-footer">
                        <div class="note-date">${mainApp.formatDate(note.updatedAt)}</div>
                        <div class="note-actions">
                            <button class="btn btn-sm btn-outline" onclick="notes.editNote('${note.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline" onclick="notes.deleteNote('${note.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    editNote(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            const modal = document.getElementById('noteModal');
            const form = document.getElementById('noteForm');
            
            document.getElementById('noteTitle').value = note.title;
            document.getElementById('noteContent').value = note.content;
            document.getElementById('noteCategory').value = note.category || 'personal';
            document.getElementById('noteColor').value = note.color || '#f5f5f5';
            form.dataset.editingId = note.id;
            
            modal.style.display = 'block';
        }
    }

    deleteNote(noteId) {
        if (confirm('¿Estás seguro de que quieres eliminar esta nota?')) {
            const userData = mainApp.getUserData();
            userData.notes = userData.notes.filter(note => note.id !== noteId);
            mainApp.saveUserData(userData);
            
            this.loadNotes();
            mainApp.showAlert('✅ Nota eliminada', 'success');
        }
    }

    getCategoryText(category) {
        const categories = {
            'personal': 'Personal',
            'trabajo': 'Trabajo',
            'ideas': 'Ideas',
            'proyectos': 'Proyectos',
            'recordatorios': 'Recordatorios'
        };
        return categories[category] || category;
    }

    getCategoryColor(category) {
        const colors = {
            'personal': '#3498db',
            'trabajo': '#e74c3c',
            'ideas': '#9b59b6',
            'proyectos': '#f39c12',
            'recordatorios': '#27ae60'
        };
        return colors[category] || '#95a5a6';
    }

    searchNotes(query) {
        return this.notes.filter(note => 
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase())
        );
    }

    getNotesByCategory(category) {
        return this.notes.filter(note => note.category === category);
    }
}