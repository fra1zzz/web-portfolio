export const ru = new URLSearchParams(location.search).get('lang') === 'ru'
export const lang = ru ? 'ru' : 'en'
const pick = (en, ruText) => ru ? ruText : en

export const copy = {
  heading: pick('Studio board', 'Задачи студии'),
  tasks: pick('Tasks', 'Задачи'),
  projects: pick('Projects', 'Проекты'),
  people: pick('Team', 'Команда'),
  workload: pick('Open tasks by assignee', 'Открытые задачи по исполнителям'),
  total: pick('Total tasks', 'Всего задач'),
  calendar: pick('Calendar', 'Календарь'),
  next: pick('Next month', 'Следующий месяц'),
  prev: pick('Previous month', 'Предыдущий месяц'),
  free: pick('No tasks due', 'Задач со сроком на этот день нет'),
  open: pick('View on board', 'Открыть на доске'),
  back: pick('Portfolio', 'Портфолио'),
  local: pick('Saved on this device', 'Сохранено на устройстве'),
  reset: pick('Reset board', 'Сбросить доску'),
  create: pick('New task', 'Новая задача'),
  edit: pick('Edit task', 'Изменить задачу'),
  submit: pick('Create task', 'Создать'),
  save: pick('Save changes', 'Сохранить'),
  view: pick('View', 'Вид'),
  board: pick('Board', 'Доска'),
  list: pick('List', 'Список'),
  search: pick('Search tasks', 'Поиск задач'),
  filters: pick('Filters', 'Фильтры'),
  project: pick('Project', 'Проект'),
  member: pick('Assignee', 'Исполнитель'),
  team: pick('Filter by team member', 'Отбор по исполнителю'),
  priority: pick('Priority', 'Приоритет'),
  clear: pick('Clear filters', 'Сбросить'),
  apply: pick('Done', 'Готово'),
  show: pick('Show all tasks', 'Все задачи'),
  matches: pick('Tasks shown', 'Показано задач'),
  empty: pick('No matches', 'Совпадений нет'),
  add: pick('Add task', 'Добавить задачу'),
  cancel: pick('Cancel', 'Отмена'),
  delete: pick('Delete', 'Удалить'),
  title: pick('Task title', 'Название задачи'),
  invalid: pick('Enter a task title.', 'Укажите название задачи.'),
  notes: pick('Notes', 'Заметки'),
  status: pick('Status', 'Статус'),
  due: pick('Due date', 'Срок'),
  cover: pick('Project artwork', 'Обложка проекта'),
  all: pick('All', 'Все'),
  noDate: pick('No date', 'Без срока'),
  today: pick('Today', 'Сегодня'),
  tomorrow: pick('Tomorrow', 'Завтра'),
  complete: pick('Completed', 'Выполнено'),
  overdue: pick('Overdue', 'Срок прошёл'),
  resetTitle: pick('Reset the board?', 'Сбросить доску?'),
  resetReason: pick('Your changes on this device will be lost. This restores all sample tasks.', 'Все изменения на этом устройстве будут потеряны. На доске останутся только исходные примеры.'),
  deleteTitle: pick('Delete this task?', 'Удалить задачу?'),
  created: pick('Task created', 'Задача создана'),
  saved: pick('Task updated', 'Задача обновлена'),
  removed: pick('Task deleted', 'Задача удалена'),
  restored: pick('Sample tasks restored', 'Примеры восстановлены'),
  moved: pick('Task moved', 'Задача перемещена'),
  unsaved: pick('Changes are temporary. Enable browser storage to save tasks on this device.', 'Изменения действуют до обновления страницы. Разрешите браузеру сохранять данные сайта.'),
  damaged: pick('Saved tasks could not be read. Showing temporary examples. Reset the board to replace the saved data.', 'Не получилось прочитать задачи. Пока показаны примеры. Чтобы заменить сохранённые данные, сбросьте доску.'),
}

export const stages = {
  todo: pick('To do', 'В планах'),
  progress: pick('In progress', 'В работе'),
  review: pick('In review', 'На проверке'),
  done: pick('Done', 'Готово'),
}
export const members = {
  mika: pick('Mika', 'Мика'),
  alex: pick('Alex', 'Алекс'),
  rue: pick('Rue', 'Ру'),
  sam: pick('Sam', 'Сэм'),
  none: pick('Unassigned', 'Никто'),
}
export const projects = { studio: pick('Studio', 'Студия'), pulse: 'Pulse', sola: 'Sola', orbit: 'Orbit', melt: 'Melt' }
export const priorities = { high: pick('High', 'Высокий'), medium: pick('Medium', 'Средний'), low: pick('Low', 'Низкий') }

const samples = [
  ['todo', 'pulse', 'mika', 'high', 1, true,
    pick('Festival poster series', 'Серия афиш фестиваля'),
    pick('Build a set of three posters for the main stage and the two listening rooms.', 'Собрать три афиши для главной сцены и двух залов прослушивания.')],
  ['todo', 'sola', 'alex', 'medium', 3, false,
    pick('Map the booking flow', 'Схема бронирования'),
    pick('Cover date selection, room availability and the confirmation screen.', 'Продумать выбор дат, проверку свободных номеров и подтверждение.')],
  ['todo', 'studio', 'sam', 'low', 6, false,
    pick('Archive spring projects', 'Весенние проекты в архив'),
    pick('Sort the final files by project and check the font licenses.', 'Разложить финальные файлы по проектам и проверить лицензии шрифтов.')],
  ['progress', 'melt', 'rue', 'high', 0, false,
    pick('Packaging mockups', 'Макеты упаковки'),
    pick('Test two colorways for the pistachio and cherry cups.', 'Примерить два цветовых варианта на стаканчики для фисташки и вишни.')],
  ['progress', 'sola', 'sam', 'medium', 2, true,
    pick('Homepage illustrations', 'Иллюстрации для главной'),
    pick('Draw the valley in morning light. Crop for wide and portrait screens.', 'Нарисовать долину на рассвете. Подготовить широкий и вертикальный форматы.')],
  ['progress', 'orbit', 'mika', 'medium', 4, false,
    pick('Onboarding animation', 'Анимация знакомства'),
    pick('Animate the product reveal and prepare a reduced motion variant.', 'Сделать анимацию появления продукта и статичный вариант.')],
  ['progress', 'studio', 'alex', 'low', 7, false,
    pick('Update case study template', 'Обновить шаблон кейсов'),
    pick('Add a modular section for portrait images.', 'Добавить блок для вертикальных снимков.')],
  ['review', 'orbit', 'alex', 'medium', 0, true,
    pick('Visual identity system', 'Фирменный стиль'),
    pick('Check the symbol in small sizes and review the campaign typography.', 'Проверить знак в маленьком размере и типографику кампании.')],
  ['review', 'pulse', 'rue', 'high', 1, false,
    pick('Lineup announcement', 'Анонс программы'),
    pick('Check the running order on all five slides.', 'Сверить порядок выступлений на всех пяти слайдах.')],
  ['review', 'sola', 'mika', 'low', 5, false,
    pick('Welcome booklet', 'Буклет для гостей'),
    pick('Proofread the trail guide before print.', 'Вычитать путеводитель по тропам перед печатью.')],
  ['done', 'studio', 'sam', 'low', -3, false,
    pick('Studio showreel edit', 'Монтаж шоурила студии'),
    pick('Cut the studio reel to 45 seconds.', 'Сократить шоурил до 45 секунд.')],
  ['done', 'melt', 'mika', 'medium', -2, true,
    pick('Mascot design', 'Персонаж бренда'),
    pick('Finalize the flower illustration in two sizes for print.', 'Подготовить иллюстрацию цветка в двух размерах для печати.')],
  ['done', 'orbit', 'rue', 'medium', -1, false,
    pick('Icon library', 'Библиотека иконок'),
    pick('Align the new icon set to a 24 px grid.', 'Выровнять иконки по сетке 24 пикселя.')],
]

export function day(offset = 0) {
  const now = new Date()
  now.setDate(now.getDate() + offset)
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

export function examples() {
  return samples.map(([status, project, member, priority, offset, cover], sample) => ({
    id: 'sample-' + sample, sample, status, project, member, priority, due: day(offset), cover,
  }))
}

// Keep translations for untouched sample fields. A user's own text always wins.
export const taskTitle = task => task.title ?? samples[task.sample][6]
export const taskNotes = task => task.notes ?? samples[task.sample][7]

export function validTask(task) {
  if (!task || typeof task.id !== 'string' || !/^[-\w]{1,60}$/.test(task.id)) return false
  if (task.sample !== undefined && (!Number.isInteger(task.sample) || !samples[task.sample])) return false
  if (task.sample === undefined && (task.title === undefined || task.notes === undefined)) return false
  for (const [field, values] of Object.entries({ status: stages, priority: priorities, member: members, project: projects })) {
    if (typeof task[field] !== 'string' || !Object.hasOwn(values, task[field])) return false
  }
  if (task.title === null || task.notes === null) return false
  if (typeof taskTitle(task) !== 'string' || !taskTitle(task).trim() || taskTitle(task).length > 120) return false
  if (typeof taskNotes(task) !== 'string' || taskNotes(task).length > 1500) return false
  if (typeof task.cover !== 'boolean' || typeof task.due !== 'string') return false
  if (task.due === '') return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(task.due) || Number.isNaN(Date.parse(task.due))) return false
  return new Date(task.due).toISOString().slice(0, 10) === task.due
}
