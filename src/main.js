import './style.css'
import {
  buildEstimatePayload,
  formatMoney,
  loadServerUrl,
  saveServerUrl,
} from './estimate.js'

const serverForm = document.querySelector('#server-form')
const serverInput = document.querySelector('#server-url')
const serverMessage = document.querySelector('#server-message')
const connectionIndicator = document.querySelector('#connection-indicator')
const estimateForm = document.querySelector('#estimate-form')
const itemsList = document.querySelector('#items-list')
const itemTemplate = document.querySelector('#item-template')
const estimateError = document.querySelector('#estimate-error')
const resultCard = document.querySelector('#result-card')
const addItemButton = document.querySelector('#add-item')

serverInput.value = loadServerUrl(window.localStorage)
addItemRow()

function addItemRow() {
  const fragment = itemTemplate.content.cloneNode(true)
  const row = fragment.querySelector('.item-row')
  const itemIndex = itemsList.children.length + 1
  const nameInput = row.querySelector('.item-name')
  const quantityInput = row.querySelector('.item-quantity')
  const priceInput = row.querySelector('.item-price')
  nameInput.id = `item-name-${itemIndex}`
  quantityInput.id = `item-quantity-${itemIndex}`
  priceInput.id = `item-price-${itemIndex}`
  row.querySelector('.item-name-label').htmlFor = nameInput.id
  row.querySelector('.item-quantity-label').htmlFor = quantityInput.id
  row.querySelector('.item-price-label').htmlFor = priceInput.id
  row.querySelector('.remove-item').addEventListener('click', () => {
    row.remove()
    Array.from(itemsList.children).forEach((item, index) => {
      item.querySelector('.remove-item').disabled = itemsList.children.length === 1
      item.querySelector('.remove-item').setAttribute('aria-label', `Удалить позицию ${index + 1}`)
    })
  })
  itemsList.append(fragment)
  Array.from(itemsList.children).forEach((item, index) => {
    item.querySelector('.remove-item').disabled = itemsList.children.length === 1
    item.querySelector('.remove-item').setAttribute('aria-label', `Удалить позицию ${index + 1}`)
  })
}

function setConnectionStatus(connected, text) {
  connectionIndicator.classList.toggle('is-connected', connected)
  connectionIndicator.innerHTML = `<span></span> ${text}`
  connectionIndicator.setAttribute('aria-label', text)
}

serverForm.addEventListener('submit', (event) => {
  event.preventDefault()
  try {
    const url = saveServerUrl(serverInput.value, window.localStorage)
    serverInput.value = url
    serverMessage.textContent = 'Адрес сохранён в этом браузере.'
    serverMessage.classList.remove('is-error')
    setConnectionStatus(false, 'Адрес сохранён')
  } catch (error) {
    serverMessage.textContent = error.message
    serverMessage.classList.add('is-error')
    setConnectionStatus(false, 'Проверьте адрес')
  }
})

addItemButton.addEventListener('click', addItemRow)

estimateForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  estimateError.textContent = ''
  resultCard.hidden = true

  let payload
  let baseUrl
  try {
    payload = buildEstimatePayload(
      document.querySelector('#project-name').value,
      [...itemsList.children].map((row) => ({
        name: row.querySelector('.item-name').value,
        quantity: row.querySelector('.item-quantity').value,
        unit_price: row.querySelector('.item-price').value,
      })),
    )
    baseUrl = saveServerUrl(serverInput.value, window.localStorage)
    serverInput.value = baseUrl
  } catch (error) {
    estimateError.textContent = error.message
    return
  }

  const submitButton = estimateForm.querySelector('[type="submit"]')
  submitButton.disabled = true
  submitButton.innerHTML = 'Считаем смету…'
  setConnectionStatus(false, 'Подключаемся')

  try {
    const response = await fetch(`${baseUrl}/api/v1/estimates/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const result = await response.json()
    if (!response.ok) {
      const detail = Array.isArray(result.detail)
        ? result.detail.map((entry) => entry.msg).join(' ')
        : result.detail
      throw new Error(detail || `Сервер ответил с ошибкой ${response.status}.`)
    }
    renderResult(result)
    setConnectionStatus(true, 'Сервер доступен')
  } catch (error) {
    estimateError.textContent = error instanceof TypeError
      ? 'Не удалось связаться с сервером. Проверьте адрес, доступность сервера и CORS.'
      : error.message
    setConnectionStatus(false, 'Нет соединения')
  } finally {
    submitButton.disabled = false
    submitButton.innerHTML = 'Рассчитать смету <span aria-hidden="true">→</span>'
  }
})

function renderResult(result) {
  document.querySelector('#result-project').textContent = result.project_name
  const lines = document.querySelector('#result-lines')
  lines.replaceChildren()
  result.items.forEach((item) => {
    const line = document.createElement('div')
    line.className = 'result-line'
    const description = document.createElement('span')
    description.textContent = `${item.name} · ${item.quantity} × ${formatMoney(item.unit_price)}`
    const amount = document.createElement('strong')
    amount.textContent = formatMoney(item.line_total)
    line.append(description, amount)
    lines.append(line)
  })
  document.querySelector('#result-total').textContent = formatMoney(result.total)
  resultCard.hidden = false
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
