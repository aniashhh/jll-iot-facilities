// Login de demonstração, usado só no modo de desenvolvimento (npm run dev) sem VITE_API_URL.
// api.js carrega este arquivo dentro de `if (import.meta.env.DEV)`, então ele não entra no build de produção (#229).
const LOGINS_SIMULADOS = { 'arthur.gestor': 'gestor', 'arthur.analista': 'analista_sustentabilidade', 'arthur.tecnico': 'tecnico' }
const SENHA_SIMULADA = '1234'
const LATENCIA_MS = 600

export async function loginMock(login, senha) {
  await new Promise((resolve) => setTimeout(resolve, LATENCIA_MS))
  const perfil = LOGINS_SIMULADOS[login]
  if (!perfil || senha !== SENHA_SIMULADA) throw new Error('Login ou senha inválidos.')
  return { user_id: login, perfil }
}
