// js/debug.js - Código de debug temporal
console.log('=== DEBUG ON AGENDAR ===');

// Verificar que los archivos se carguen
console.log('Archivos cargados:');
console.log('- auth.js:', typeof auth !== 'undefined');
console.log('- app.js:', typeof app !== 'undefined');

// Verificar localStorage
console.log('LocalStorage:');
console.log('- onAgendarUsers:', localStorage.getItem('onAgendarUsers'));
console.log('- onAgendarCurrentUser:', localStorage.getItem('onAgendarCurrentUser'));

// Verificar formularios
console.log('Formularios:');
console.log('- loginForm:', document.getElementById('loginForm'));
console.log('- registerForm:', document.getElementById('registerForm'));

// Forzar recarga si hay problemas
if (window.performance && window.performance.navigation.type === 1) {
    console.log('Página cargada por primera vez');
} else {
    console.log('Página recargada');
}