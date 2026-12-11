const pad = (n) => String(n).padStart(2, '0')

export const hoje = () => new Date().toLocaleDateString('sv-SE')

export function partes(dataHora) {
  const d = new Date(dataHora.includes('T') ? dataHora : dataHora.replace(' ', 'T'))
  return {
    dia: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    hora: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}
export const formatarDia = (dia) => dia.split('-').reverse().join('/')