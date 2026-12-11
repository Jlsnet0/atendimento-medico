export function getToken() {
  return localStorage.getItem('token') ?? sessionStorage.getItem('token')
}

export function perfilDoToken(token) {
  try {
    return JSON.parse(atob(token.split('.')[1])).perfil
  } catch {
    return null
  }
}

export function perfilAtual() {
  const token = getToken()
  return token ? perfilDoToken(token) : null
}

export function logout() {
  localStorage.removeItem('token')
  sessionStorage.removeItem('token')
}

export const rotaDoPerfil = {
  secretaria: '/secretaria',
  medico: '/medico',
  paciente: '/paciente',
}