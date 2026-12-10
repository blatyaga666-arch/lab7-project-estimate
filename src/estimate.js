export const SERVER_URL_STORAGE_KEY = 'project-estimate-server-url'
export const DEFAULT_SERVER_URL = 'http://localhost:8000'

export function normalizeServerUrl(value) {
  const raw = String(value ?? '').trim()
  if (!raw) throw new Error('Укажите адрес сервера.')

  const withProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`
  let url
  try {
    url = new URL(withProtocol)
  } catch {
    throw new Error('Проверьте адрес сервера.')
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Адрес должен начинаться с http:// или https://.')
  }
  if (url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new Error('Укажите адрес сервера без пути, параметров и пароля.')
  }
  return url.origin.replace(/\/$/, '')
}

export function loadServerUrl(storage) {
  const saved = storage.getItem(SERVER_URL_STORAGE_KEY)
  if (!saved) return DEFAULT_SERVER_URL
  try {
    return normalizeServerUrl(saved)
  } catch {
    return DEFAULT_SERVER_URL
  }
}

export function saveServerUrl(value, storage) {
  const url = normalizeServerUrl(value)
  storage.setItem(SERVER_URL_STORAGE_KEY, url)
  return url
}

export function buildEstimatePayload(projectName, rows) {
  const name = String(projectName ?? '').trim()
  if (!name) throw new Error('Введите название проекта.')
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('Добавьте хотя бы одну позицию.')

  const items = rows.map((row, index) => {
    const itemName = String(row.name ?? '').trim()
    const quantity = Number(row.quantity)
    const priceText = String(row.unit_price ?? '').trim()
    const pricePattern = /^\d+(\.\d{1,2})?$/
    if (!itemName) throw new Error(`Введите название позиции ${index + 1}.`)
    if (!Number.isInteger(quantity) || quantity <= 0) throw new Error(`Количество в позиции ${index + 1} должно быть целым числом больше нуля.`)
    if (!pricePattern.test(priceText)) throw new Error(`Укажите цену в позиции ${index + 1} с точностью до двух знаков.`)
    return { name: itemName, quantity, unit_price: priceText }
  })

  return { project_name: name, items }
}

export function formatMoney(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return String(value)
  return `${new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)} ₽`
}
