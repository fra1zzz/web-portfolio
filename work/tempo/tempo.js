import './shell.js'
import {
  copy, day, examples, lang, members, priorities, projects, ru, stages, taskNotes, taskTitle, validTask,
} from './content.js'
import { icon } from './icons.js'

const byId = id => document.getElementById(id)
const board = byId('board')
const section = document.body.dataset.section
const parameters = new URLSearchParams(location.search)
let selectedDate = day()
const localLink = (path, key, value) => {
  const params = new URLSearchParams()
  if (ru) params.set('lang', 'ru')
  if (key) params.set(key, value)
  return path + (params.size ? '?' + params : '')
}
for (const link of document.querySelectorAll('nav a')) {
  link.href = localLink(link.getAttribute('href'))
  if (link.dataset.page === section) link.setAttribute('aria-current', 'page')
}
for (const [id, label] of Object.entries(projects)) {
  const shortcut = node('a', 'shortcut', label)
  shortcut.href = localLink('./', 'project', id)
  shortcut.prepend(node('span', 'swatch ' + id))
  shortcut.append(node('span', 'amount'))
  shortcut.dataset.shortcut = id
  byId('shortcuts').append(shortcut)
}
if (!board) document.querySelector('.views').remove()
document.querySelector('h1').textContent = { board: copy.heading, projects: copy.projects, calendar: copy.calendar, team: copy.people }[section]
byId('dateline').textContent = new Date().toLocaleDateString(lang, { weekday: 'long', month: 'long', day: 'numeric' })
const editor = byId('editor')
const form = byId('task-form')
const confirmation = byId('confirm')
const panel = byId('panel')
const query = byId('query')
const filters = ['project', 'member', 'priority']
const filter = key => byId(key + '-filter')
const storageKey = 'tempo.studio.v1'
const dateFormat = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' })
const longDateFormat = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' })

document.documentElement.lang = lang
document.title = document.querySelector('h1').textContent + ' · Tempo'
query.placeholder = copy.search
if (ru) {
  byId('back').href = '../../ru/#work'
  byId('language').href = location.pathname
  byId('language').hreflang = 'en'
  byId('language').textContent = 'EN'
}
for (const el of document.querySelectorAll('[data-copy]')) el.textContent = copy[el.dataset.copy]
for (const el of document.querySelectorAll('[data-label]')) {
  el.title = copy[el.dataset.label]
  el.setAttribute('aria-label', el.title)
}
for (const [field, entries] of Object.entries({ status: stages, priority: priorities, member: members, project: projects })) {
  if (filter(field)) filter(field).add(new Option(copy.all, ''))
  for (const [value, label] of Object.entries(entries)) {
    byId(field).add(new Option(label, value))
    filter(field)?.add(new Option(label, value))
  }
}

for (const key of filters) {
  if (parameters.has(key)) filter(key).value = parameters.get(key)
}

function warning(text = '') {
  byId('storage').hidden = !!text
  byId('warning').hidden = !text
  byId('warning').textContent = text
}

let protectData = false
let snapshot
function persist() {
  if (protectData) return
  try {
    const raw = JSON.stringify(tasks)
    localStorage.setItem(storageKey, raw)
    snapshot = raw
    warning()
  } catch {
    warning(copy.unsaved)
  }
}

function load() {
  let raw
  try {
    raw = localStorage.getItem(storageKey)
  } catch {
    warning(copy.unsaved)
    return examples()
  }
  snapshot = raw
  protectData = false
  warning()
  if (raw === null) return examples()
  try {
    const saved = JSON.parse(raw)
    if (Array.isArray(saved) && saved.every(validTask) && new Set(saved.map(t => t.id)).size === saved.length) return saved
  } catch {
    // Invalid JSON and an incompatible schema both require a deliberate reset.
  }
  protectData = true
  warning(copy.damaged)
  return examples()
}

let tasks = load()
let editing = null
let dragging = null
let toastTimer

// Keep an open draft intact while refreshing the underlying board.
function refreshBoard() {
  try {
    if (localStorage.getItem(storageKey) === snapshot) return false
  } catch {
    warning(copy.unsaved)
    return false
  }
  tasks = load()
  render()
  return true
}

function checkDraft() {
  refreshBoard()
  if (!editing) return true
  const current = tasks.find(t => t.id === editing.id)
  if (JSON.stringify(current) !== JSON.stringify(editing)) {
    const conflict = byId('conflict')
    conflict.textContent = ru
      ? 'Задачу изменили в другой вкладке. Скопируйте свой текст и откройте задачу заново.'
      : 'This task changed in another tab. Copy your draft and reopen the task.'
    conflict.hidden = false
    return false
  }
  editing = current
  return true
}

window.addEventListener('storage', event => {
  if ((event.key === storageKey || event.key === null) && !dragging && !confirmation.open) refreshBoard()
})

function tell(message) {
  const toast = byId('toast')
  clearTimeout(toastTimer)
  toast.textContent = message
  toastTimer = setTimeout(() => { toast.textContent = '' }, 2200)
}

function node(tag, className, value) {
  const el = document.createElement(tag)
  el.className = className
  if (value) el.textContent = value
  return el
}

function image(file, className, label = '') {
  const img = node('img', className)
  img.src = file + '.svg'
  img.alt = label
  img.draggable = false
  return img
}

for (const [id, name] of Object.entries(members)) {
  if (id === 'none') continue
  const person = node('button', 'person')
  person.title = name
  person.dataset.member = id
  person.setAttribute('aria-label', name)
  person.append(image(id, 'avatar'))
  person.addEventListener('click', () => {
    const select = filter('member')
    select.value = select.value === id ? '' : id
    render()
  })
  byId('team').append(person)
}

function dueLabel(task) {
  if (!task.due) return copy.noDate
  if (task.due === day()) return copy.today
  if (task.due === day(1)) return copy.tomorrow
  const date = new Date(task.due + 'T12:00:00')
  const format = date.getFullYear() === new Date().getFullYear() ? dateFormat : longDateFormat
  return format.format(date)
}

function makeCard(task) {
  const card = node('button', 'card')
  card.dataset.id = task.id
  card.draggable = true
  card.addEventListener('click', () => openEditor(task.status, task))
  if (task.cover && task.project !== 'studio') card.append(image(task.project, 'art'))
  const project = node('span', 'project ' + task.project, projects[task.project])
  const priority = node('span', 'signal ' + task.priority)
  priority.title = copy.priority + ' · ' + priorities[task.priority]
  priority.setAttribute('role', 'img')
  priority.setAttribute('aria-label', priority.title)
  priority.append(node('i', ''), node('i', ''), node('i', ''))
  const grip = node('span', 'grip')
  grip.append(icon('grip'))
  const date = node('span', 'due')
  if (task.status === 'done') {
    date.classList.add('finished')
    date.title = copy.complete
  } else if (task.due && task.due < day()) {
    date.classList.add('late')
    date.title = copy.overdue
  }
  date.append(icon(task.status === 'done' ? 'tick' : 'date'), dueLabel(task))
  const person = node('span', 'assignee')
  person.title = members[task.member]
  if (task.member === 'none') {
    person.setAttribute('aria-label', person.title)
    person.setAttribute('role', 'img')
    person.append(icon('user'))
  } else {
    person.append(image(task.member, 'avatar', person.title))
  }
  const name = node('span', 'name', taskTitle(task))
  name.dir = 'auto'
  card.append(project, grip, name, priority, date, person)
  return card
}

function matches(task) {
  if (!filters.every(key => !filter(key).value || filter(key).value === task[key])) return false
  const text = [taskTitle(task), taskNotes(task), members[task.member], projects[task.project]].join(' ')
  return text.toLowerCase().includes(query.value.trim().toLowerCase())
}

function render() {
  for (const link of byId('shortcuts').children) {
    const id = link.dataset.shortcut
    link.lastElementChild.textContent = tasks.filter(task => task.project === id && task.status !== 'done').length
    link.lastElementChild.title = copy.workload
    link.classList.toggle('chosen', filter('project').value === id)
  }
  const selected = filters.filter(key => filter(key).value).length
  byId('filter-count').hidden = !selected
  byId('filter-count').textContent = selected
  byId('clear').disabled = !selected
  for (const person of byId('team').children) {
    person.setAttribute('aria-pressed', person.dataset.member === filter('member').value)
  }
  const filtered = selected > 0 || !!query.value.trim()
  const visible = tasks.filter(matches)
  byId('matches').hidden = !filtered
  byId('summary').textContent = copy.matches + ' · ' + visible.length + ' / ' + tasks.length
  if (section === 'calendar') return renderCalendar(visible)
  if (section === 'projects') return renderProjects(visible)
  if (section === 'team') return renderTeam(visible)
  const columns = document.createDocumentFragment()
  for (const [status, label] of Object.entries(stages)) {
    const column = node('section', 'column ' + status)
    column.dataset.status = status
    column.setAttribute('aria-label', label)
    const group = visible.filter(task => task.status === status)
    const head = node('div', 'column-head')
    const mark = node('span', 'mark')
    if (status === 'done') mark.append(icon('tick'))
    const count = node('span', 'count', String(group.length))
    const add = node('button', 'quiet square')
    add.title = copy.add + ' · ' + label
    add.setAttribute('aria-label', add.title)
    add.append(icon('plus'))
    add.addEventListener('click', () => openEditor(status))
    head.append(mark, node('h2', '', label), count, add)
    column.append(head)
    for (const task of group) column.append(makeCard(task))
    if (filtered && !group.length) {
      column.append(node('p', 'empty', copy.empty))
    } else {
      const insert = node('button', 'insert quiet')
      insert.append(icon('plus'), copy.add)
      insert.addEventListener('click', () => openEditor(status))
      column.append(insert)
    }
    columns.append(column)
  }
  board.replaceChildren(columns)
}

window.addEventListener('pageshow', event => { if (event.persisted) refreshBoard() })

function action(label, className, handler) {
  const button = node('button', className)
  button.title = label
  button.setAttribute('aria-label', label)
  button.addEventListener('click', handler)
  return button
}

function rows(parent, items) {
  for (const task of items) {
    const row = node('button', 'entry ' + task.status)
    row.dataset.id = task.id
    row.addEventListener('click', () => openEditor(task.status, task))
    const mark = node('span', 'mark')
    mark.title = stages[task.status]
    mark.setAttribute('aria-label', mark.title)
    mark.setAttribute('role', 'img')
    if (task.status === 'done') mark.append(icon('tick'))
    const text = node('span', 'entry-text', taskTitle(task))
    const detail = section === 'projects' ? members[task.member] : projects[task.project]
    text.append(node('small', '', detail + ' · ' + stages[task.status]))
    const late = task.status !== 'done' && task.due && task.due < day()
    row.append(mark, text, node('span', late ? 'late' : 'entry-date', dueLabel(task)))
    parent.append(row)
  }
}

function group(key, id, label, tasks) {
  const unit = node('section', 'unit')
  unit.dataset[key === 'project' ? 'project' : 'owner'] = id
  const head = node('div', 'unit-head')
  if (key === 'project') {
    if (id !== 'studio') unit.append(image(id, 'banner'))
    else {
      const studio = node('div', 'banner brand', 'Tempo')
      studio.prepend(image('tempo', ''))
      unit.append(studio)
    }
  } else if (id !== 'none') head.append(image(id, 'avatar', ''))
  const add = action(copy.add + ' · ' + label, 'quiet square add-group', () => openEditor('todo', null, { [key]: id }))
  add.append(icon('plus'))
  const done = tasks.filter(task => task.status === 'done').length
  head.append(node('h2', '', label), node('small', '', stages.done + ' ' + done + '/' + tasks.length), add)
  unit.append(head)
  rows(unit, tasks)
  const link = node('a', 'open-board quiet', copy.open)
  link.href = localLink('./', key, id)
  link.append(icon('right'))
  unit.append(link)
  return unit
}

function renderProjects(visible) {
  const stats = byId('stats')
  stats.replaceChildren()
  for (const [status, label] of Object.entries({ total: copy.total, ...stages })) {
    const count = status === 'total' ? visible.length : visible.filter(item => item.status === status).length
    const stat = node('div', 'stat ' + status, label)
    stat.append(node('strong', '', String(count)))
    stats.append(stat)
  }
  const projectsList = byId('projects')
  projectsList.replaceChildren()
  for (const id of ['pulse', 'orbit', 'sola', 'melt', 'studio']) {
    const items = visible.filter(task => task.project === id)
    if (items.length || byId('matches').hidden) projectsList.append(group('project', id, projects[id], items))
  }
}

function renderTeam(visible) {
  const chart = byId('workload')
  const people = byId('people')
  chart.replaceChildren(node('h2', '', copy.workload))
  people.replaceChildren()
  const counts = Object.keys(members).map(id => visible.filter(task => task.member === id && task.status !== 'done').length)
  Object.entries(members).forEach(([id, label], index) => {
    const track = node('div', 'track', label)
    const bar = node('progress', '')
    bar.max = Math.max(...counts, 1)
    bar.value = counts[index]
    bar.setAttribute('aria-label', label)
    track.append(bar, String(bar.value))
    chart.append(track)
    const items = visible.filter(task => task.member === id)
    if (items.length || byId('matches').hidden) people.append(group('member', id, label, items))
  })
}

function isoDate(date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

function changeMonth(offset) {
  const date = new Date(selectedDate + 'T12:00:00')
  date.setMonth(date.getMonth() + offset, 1)
  selectedDate = isoDate(date)
  render()
}

byId('next')?.addEventListener('click', () => changeMonth(1))
byId('prev')?.addEventListener('click', () => changeMonth(-1))
byId('today')?.addEventListener('click', () => { selectedDate = day(); render() })

function renderCalendar(visible) {
  const grid = byId('days')
  const date = new Date(selectedDate + 'T12:00:00')
  date.setDate(1)
  const month = date.getMonth()
  byId('month').textContent = date.toLocaleDateString(lang, { month: 'long', year: 'numeric' })
  byId('prev').disabled = selectedDate.startsWith('0001-01')
  byId('next').disabled = selectedDate.startsWith('9999-12')
  grid.replaceChildren()
  for (let i = 0; i < 7; i++) {
    grid.append(node('span', 'weekday', new Date(2024, 0, i + 1).toLocaleDateString(lang, { weekday: 'short' })))
  }
  date.setDate(1 - (date.getDay() + 6) % 7)
  do {
    const key = isoDate(date)
    const items = visible.filter(task => task.due === key)
    const cell = action(longDateFormat.format(date) + ' · ' + items.length, 'day', () => {
      selectedDate = key
      render()
      grid.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
    })
    cell.disabled = date.getFullYear() < 1 || date.getFullYear() > 9999
    cell.dataset.day = key
    cell.setAttribute('aria-pressed', key === selectedDate)
    if (key === day()) cell.setAttribute('aria-current', 'date')
    if (date.getMonth() !== month) cell.classList.add('outside')
    cell.append(node('b', '', String(date.getDate())))
    const dots = node('span', 'dots')
    for (const task of items.slice(0, 3)) dots.append(node('i', 'swatch ' + task.project))
    if (items.length > 3) dots.append('+')
    cell.append(dots)
    grid.append(cell)
    date.setDate(date.getDate() + 1)
  } while (date.getMonth() === month || date.getDay() !== 1)
  const agenda = byId('agenda')
  const header = node('div', 'unit-head')
  const add = action(copy.add, 'quiet square', () => openEditor('todo'))
  add.id = 'add-day'
  add.append(icon('plus'))
  header.append(node('h2', '', longDateFormat.format(new Date(selectedDate + 'T12:00:00'))), add)
  agenda.replaceChildren(header)
  const items = visible.filter(task => task.due === selectedDate)
  rows(agenda, items)
  if (!items.length) agenda.append(node('p', 'empty', copy.free))
  const undated = byId('undated')
  const backlog = visible.filter(task => !task.due)
  undated.hidden = backlog.length === 0
  undated.replaceChildren(node('h2', 'unit-head', copy.noDate))
  rows(undated, backlog)
}

function clearFilters() {
  for (const key of filters) filter(key).value = ''
}

function clearSearch() {
  clearFilters()
  query.value = ''
}

function showFilters(open, returnFocus = false) {
  panel.hidden = !open
  byId('filters').setAttribute('aria-expanded', open)
  if (open) filter('project').focus()
  else if (returnFocus) byId('filters').focus()
}

byId('filters').addEventListener('click', () => showFilters(panel.hidden))
byId('apply').addEventListener('click', () => showFilters(false, true))
panel.addEventListener('change', render)
byId('clear').addEventListener('click', () => {
  clearFilters()
  render()
  filter('project').focus()
})
byId('show-all').addEventListener('click', () => {
  clearSearch()
  render()
  query.focus()
})
document.addEventListener('click', event => {
  if (!event.target.closest('.filter-anchor')) showFilters(false)
})
document.addEventListener('focusin', event => {
  if (!panel.hidden && !event.target.closest('.filter-anchor')) showFilters(false)
})
query.addEventListener('input', render)
document.addEventListener('keydown', event => {
  if (editor.open || confirmation.open) return
  if (event.key === 'Escape' && !panel.hidden) showFilters(false, true)
  if (event.key === '/' && event.target !== query && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault()
    query.focus()
    query.select()
  }
})
for (const button of document.querySelectorAll('[data-view]')) {
  button.addEventListener('click', () => {
    board.classList.toggle('list', button.dataset.view === 'list')
    for (const choice of document.querySelectorAll('[data-view]')) choice.setAttribute('aria-pressed', choice === button)
  })
}

function updateCover() {
  const cover = byId('cover')
  cover.disabled = byId('project').value === 'studio'
  if (cover.disabled) cover.checked = false
}
byId('project').addEventListener('change', updateCover)

function openEditor(status, task = null, defaults = {}) {
  editing = task
  byId('conflict').hidden = true
  form.reset()
  byId('editor-heading').textContent = task ? copy.edit : copy.create
  byId('submit').textContent = task ? copy.save : copy.submit
  byId('delete').hidden = !task
  byId('title').setCustomValidity('')
  byId('title').value = task ? taskTitle(task) : ''
  byId('notes').value = task ? taskNotes(task) : ''
  byId('status').value = status
  byId('due').value = task?.due ?? (section === 'calendar' ? selectedDate : '')
  byId('project').value = task?.project || defaults.project || filter('project').value || 'studio'
  byId('priority').value = task?.priority || filter('priority').value || 'medium'
  byId('member').value = task?.member || defaults.member || filter('member').value || 'none'
  byId('cover').checked = task?.cover ?? false
  updateCover()
  editor.showModal()
}

function confirmAction(title, reason, action, callback) {
  byId('confirm-title').textContent = title
  byId('reason').textContent = reason
  byId('proceed').textContent = action
  confirmation.returnValue = ''
  confirmation.addEventListener('close', () => {
    if (confirmation.returnValue === 'ok') callback()
    else refreshBoard()
  }, { once: true })
  confirmation.showModal()
}

function commit(message, task) {
  persist()
  if (task && !matches(task)) clearSearch()
  if (task?.due) selectedDate = task.due
  render()
  if (task) {
    const card = document.querySelector('[data-id="' + task.id + '"]')
    card.focus({ preventScroll: true })
    card.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  } else {
    byId('create').focus({ preventScroll: true })
  }
  tell(message)
}

byId('create').addEventListener('click', () => openEditor('todo'))
for (const id of ['cancel', 'close']) byId(id).addEventListener('click', () => editor.close())
byId('title').addEventListener('input', () => byId('title').setCustomValidity(''))
form.addEventListener('submit', event => {
  event.preventDefault()
  const title = byId('title').value.trim()
  if (!title) {
    byId('title').setCustomValidity(copy.invalid)
    byId('title').reportValidity()
    return
  }
  if (!checkDraft()) return
  const notes = byId('notes').value.trim()
  const task = editing ? { ...editing } : { id: crypto.randomUUID() }
  if (!editing || title !== taskTitle(editing)) task.title = title
  if (!editing || notes !== taskNotes(editing)) task.notes = notes
  for (const key of ['status', 'due', ...filters]) task[key] = byId(key).value
  task.cover = byId('cover').checked
  if (!editing) tasks.unshift(task)
  else tasks[tasks.indexOf(editing)] = task
  editor.close()
  commit(editing ? copy.saved : copy.created, task)
})
byId('delete').addEventListener('click', () => {
  confirmAction(copy.deleteTitle, taskTitle(editing), copy.delete, () => {
    if (!checkDraft()) return
    tasks = tasks.filter(task => task !== editing)
    editor.close()
    commit(copy.removed)
  })
})
byId('reset').addEventListener('click', () => {
  confirmAction(copy.resetTitle, copy.resetReason, copy.reset, () => {
    if (refreshBoard()) return tell(ru ? 'Доска изменилась. Подтвердите сброс ещё раз.' : 'Board changed. Confirm reset again.')
    tasks = examples()
    protectData = false
    clearSearch()
    commit(copy.restored)
  })
})

function removeDropHint() {
  board.querySelector('.target')?.classList.remove('target')
  board.querySelector('.before')?.classList.remove('before')
}

function endDrag() {
  removeDropHint()
  board.querySelector('.dragging')?.classList.remove('dragging')
  dragging = null
}

board?.addEventListener('dragstart', event => {
  const card = event.target.closest('.card')
  if (!card) return
  dragging = tasks.find(task => task.id === card.dataset.id)
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', dragging.id)
  card.classList.add('dragging')
})

function nextCard(column, y) {
  for (const card of column.querySelectorAll('.card:not(.dragging)')) {
    const rect = card.getBoundingClientRect()
    if (y < rect.top + rect.height / 2) return card
  }
}

board?.addEventListener('dragover', event => {
  if (!dragging) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
  const column = event.target.closest('.column')
  removeDropHint()
  if (column) {
    column.classList.add('target')
    nextCard(column, event.clientY)?.classList.add('before')
  }
})
board?.addEventListener('dragleave', event => {
  if (!board.contains(event.relatedTarget)) removeDropHint()
})
board?.addEventListener('dragend', () => { endDrag(); refreshBoard() })
board?.addEventListener('drop', event => {
  const column = event.target.closest('.column')
  if (!dragging || !column) return
  event.preventDefault()
  const moved = dragging
  const before = nextCard(column, event.clientY)
  endDrag()
  if (refreshBoard()) return tell(ru ? 'Доска изменилась. Повторите перенос.' : 'Board changed. Try moving again.')
  moved.status = column.dataset.status
  tasks.splice(tasks.indexOf(moved), 1)
  const index = before ? tasks.findIndex(task => task.id === before.dataset.id) : tasks.length
  tasks.splice(index, 0, moved)
  commit(copy.moved + ' · ' + stages[moved.status], moved)
})

render()
