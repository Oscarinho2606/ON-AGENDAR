// Sistema de Autenticación - ON AGENDAR
class AuthSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('onAgendarUsers')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('onAgendarCurrentUser')) || null;
        this.init();
    }

    init() {
        console.log('🔐 Sistema de autenticación iniciado');
        
        // Si ya está logueado y está en login, redirigir a index
        if (this.currentUser && window.location.pathname.endsWith('login.html')) {
            console.log('✅ Usuario ya autenticado, redirigiendo...');
            window.location.href = 'index.html';
            return;
        }

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }

        // Toggle between forms
        const showRegister = document.getElementById('showRegister');
        if (showRegister) {
            showRegister.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('loginCard').classList.add('hidden');
                document.getElementById('registerCard').classList.remove('hidden');
            });
        }

        const showLogin = document.getElementById('showLogin');
        if (showLogin) {
            showLogin.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('registerCard').classList.add('hidden');
                document.getElementById('loginCard').classList.remove('hidden');
            });
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
    }

    handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        if (!username || !password) {
            this.showAlert('❌ Por favor completa todos los campos', 'error');
            return;
        }

        console.log('🔑 Intentando login:', username);

        const user = this.users.find(u => u.username === username && u.password === password);
        
        if (user) {
            console.log('✅ Login exitoso:', user);
            this.currentUser = user;
            localStorage.setItem('onAgendarCurrentUser', JSON.stringify(user));
            
            this.showAlert('🎉 ¡Inicio de sesión exitoso! Redirigiendo...', 'success');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            console.log('❌ Login fallido');
            this.showAlert('❌ Usuario o contraseña incorrectos', 'error');
        }
    }

    handleRegister() {
        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        if (!username || !email || !password || !confirmPassword) {
            this.showAlert('❌ Por favor completa todos los campos', 'error');
            return;
        }

        if (password.length < 6) {
            this.showAlert('❌ La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showAlert('❌ Las contraseñas no coinciden', 'error');
            return;
        }

        if (this.users.find(user => user.username === username)) {
            this.showAlert('❌ El usuario ya existe', 'error');
            return;
        }

        if (this.users.find(user => user.email === email)) {
            this.showAlert('❌ El email ya está registrado', 'error');
            return;
        }

        // Crear nuevo usuario
        const newUser = {
            id: Date.now().toString(),
            username,
            email,
            password,
            createdAt: new Date().toISOString(),
            plan: 'empresarial'
        };

        this.users.push(newUser);
        localStorage.setItem('onAgendarUsers', JSON.stringify(this.users));

        // Auto login después del registro
        this.currentUser = newUser;
        localStorage.setItem('onAgendarCurrentUser', JSON.stringify(newUser));
        
        console.log('✅ Registro exitoso:', newUser);
        
        this.showAlert('🎉 ¡Cuenta empresarial creada! Redirigiendo...', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    logout() {
        if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
            this.currentUser = null;
            localStorage.removeItem('onAgendarCurrentUser');
            window.location.href = 'login.html';
        }
    }

    showAlert(message, type = 'info') {
        // Crear elemento de alerta
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.innerHTML = `
            <div class="alert-content">
                <span>${message}</span>
                <button class="alert-close">&times;</button>
            </div>
        `;

        // Estilos para la alerta
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        alertDiv.querySelector('.alert-content').style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
        `;

        alertDiv.querySelector('.alert-close').style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        document.body.appendChild(alertDiv);

        // Cerrar alerta
        alertDiv.querySelector('.alert-close').addEventListener('click', () => {
            alertDiv.remove();
        });

        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    updateUI() {
        if (this.currentUser && document.getElementById('username')) {
            document.getElementById('username').textContent = this.currentUser.username;
            const userInitial = document.getElementById('userInitial');
            if (userInitial) {
                userInitial.textContent = this.currentUser.username.charAt(0).toUpperCase();
            }
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.auth = new AuthSystem();
});