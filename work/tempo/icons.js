const paths = {
  projects: 'M3 5h7l2 3h9v12H3zM3 11h18',
  team: 'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM2 20q0-6 6.5-6t6.5 6M16 5a3.5 3.5 0 0 1 0 7m1 2q5 0 5 6',
  right: 'M4 12h16M13 5l7 7-7 7',
  left: 'M20 12H4M11 5l-7 7 7 7',
  plus: 'M5 12h14M12 5v14',
  close: 'M6 6l12 12M6 18L18 6',
  reset: 'M3 5v6h6M3 11a9 9 0 1 1 2.6 7.7',
  drive: 'M3 14l2-9h14l2 9v5H3zM3 14h18M7 16.5h.3M11 16.5h.3',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
  board: 'M3.5 5h4v14h-4zM10 5h4v10h-4zM16.5 5h4v12h-4z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  filter: 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  date: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  tick: 'M5 12l5 5 9-10',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21q0-7 8-7t8 7',
  grip: 'M8 5h.1M16 5h.1M8 12h.1M16 12h.1M8 19h.1M16 19h.1',
}
const svgNS = 'http://www.w3.org/2000/svg'
export function icon(name) {
  const element = document.createElementNS(svgNS, 'svg')
  element.setAttribute('viewBox', '0 0 24 24')
  element.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(svgNS, 'path')
  path.setAttribute('d', paths[name])
  element.append(path)
  return element
}
for (const node of document.querySelectorAll('[data-icon]')) node.replaceWith(icon(node.dataset.icon))
