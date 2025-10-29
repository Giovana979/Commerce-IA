document.addEventListener('DOMContentLoaded', () => {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const artPanel = document.getElementById('art-panel');
    const togglePassword = document.getElementById('togglePassword');
    const loginForm = document.querySelector('form');

    emailInput.addEventListener('focus', () => { artPanel.classList.add('email-focused'); artPanel.classList.remove('password-focused'); });
    passwordInput.addEventListener('focus', () => { artPanel.classList.add('password-focused'); artPanel.classList.remove('email-focused'); });
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
    });

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = emailInput.value;
        const password = passwordInput.value;

        if (email === 'anna@gmail.com' && password === '123456') {
            sessionStorage.setItem('statusLogin', 'logado');
            sessionStorage.setItem('usuarioLogado', email);
            window.location.href = 'index.html';
        } else {
            alert('E-mail ou senha incorretos! (Tente anna@gmail.com e a senha 123456)');
        }
    });
});