const pad = (n) => String(n).padStart(2, '0')

// data local no formato YYYY-MM-DD
export const hoje = () => new Date().toLocaleDateString('sv-SE')

// data_hora pode chegar como "2026-12-10 13:00:00" ou "2026-12-10T16:00:00.000Z"
export function partes(dataHora) {
  const d = new Date(dataHora.includes('T') ? dataHora : dataHora.replace(' ', 'T'))
  return {
    dia: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    hora: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}