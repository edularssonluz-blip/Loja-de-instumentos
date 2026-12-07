const API_URL = 'http://localhost:3000/api';

if (localStorage.getItem('adminToken')) {
    window.location.replace('dashboard.html');
}

const formLogin = document.getElementById('form-login');
const msgLogin = document.getElementById('msg-login');

formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgLogin.textContent = '';
    msgLogin.className = 'feedback-msg';

    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha }),
        });

        const data = await res.json();

        if (!res.ok) {
            msgLogin.textContent = data.erro || 'Credenciais inválidas.';
            msgLogin.classList.add('error');
            return;
        }

        localStorage.setItem('adminToken', data.token);
        window.location.href = 'dashboard.html';
    } catch (err) {
        msgLogin.textContent = 'Erro de conexão com a API.';
        msgLogin.classList.add('error');
    }
});
