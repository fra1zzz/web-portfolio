// Only static layout belongs here. User input is rendered with textContent.
document.querySelector('header').insertAdjacentHTML('beforeend', `
  <div class="brand"><img src="tempo.svg" width="36" height="36" alt="">Tempo</div>
  <nav>
    <a data-page="board" href="./"><span data-icon="board"></span><span data-copy="tasks"></span></a>
    <a data-page="projects" href="projects.html"><span data-icon="projects"></span><span data-copy="projects"></span></a>
    <a data-page="calendar" href="calendar.html"><span data-icon="date"></span><span data-copy="calendar"></span></a>
    <a data-page="team" href="team.html"><span data-icon="team"></span><span data-copy="people"></span></a>
  </nav>
  <aside>
    <p data-copy="projects"></p>
    <div id="shortcuts"></div>
  </aside>
  <div class="utilities">
    <span class="local" id="storage"><span data-icon="drive"></span><span data-copy="local"></span></span>
    <button class="quiet" id="reset" data-label="reset"><span data-icon="reset"></span><span class="wide" data-copy="reset"></span></button>
    <a class="quiet" id="back" href="../../#work"><span data-icon="left"></span><span data-copy="back">Portfolio</span></a>
    <a id="language" href="?lang=ru" hreflang="ru" class="quiet">RU</a>
  </div>
`)

document.querySelector('.workspace').insertAdjacentHTML('afterbegin', `
  <p id="warning" role="alert" hidden></p>
  <p id="dateline"></p>
  <div class="heading">
    <h1></h1>
    <div class="team" role="group" data-label="team" id="team"></div>
    <button class="primary" id="create"><span data-icon="plus"></span><span data-copy="create">New task</span></button>
  </div>
  <div class="toolbar">
  <div class="views" role="group" data-label="view">
    <button data-view="board" aria-pressed="true"><span data-icon="board"></span><span data-copy="board"></span></button>
    <button data-view="list" aria-pressed="false"><span data-icon="list"></span><span data-copy="list"></span></button>
  </div>
  <div class="tools">
    <label class="search">
      <span data-icon="search"></span>
      <input id="query" type="search" data-label="search" autocomplete="off" maxlength="160" placeholder="Search tasks">
      <kbd>/</kbd>
    </label>
    <div class="filter-anchor">
      <button id="filters" class="secondary" aria-expanded="false" aria-controls="panel">
        <span data-icon="filter"></span><span data-copy="filters"></span><span id="filter-count" hidden></span>
      </button>
      <div id="panel" hidden>
        <label><span data-copy="project"></span><select id="project-filter"></select></label>
        <label><span data-copy="member"></span><select id="member-filter"></select></label>
        <label><span data-copy="priority"></span><select id="priority-filter"></select></label>
        <div class="row">
          <button class="quiet" id="clear" data-copy="clear"></button>
          <button class="primary" id="apply" data-copy="apply"></button>
        </div>
      </div>
    </div>
  </div>
</div>

  <div class="matches" id="matches" hidden>
    <span id="summary" aria-live="polite"></span>
    <button id="show-all" class="quiet"><span data-icon="close"></span><span data-copy="show"></span></button>
  </div>
`)

document.body.insertAdjacentHTML('beforeend', `
  <dialog id="editor" aria-labelledby="editor-heading">
    <form id="task-form" autocomplete="off">
      <div class="row">
        <h2 id="editor-heading"></h2>
        <button class="quiet square" type="button" id="close" data-label="cancel"><span data-icon="close"></span></button>
      </div>
      <label><span data-copy="title"></span><input id="title" maxlength="120" required autofocus></label>
      <label><span data-copy="notes"></span><textarea id="notes" rows="3" maxlength="1500"></textarea></label>
      <div class="fields">
        <label><span data-copy="status"></span><select id="status"></select></label>
        <label><span data-copy="priority"></span><select id="priority"></select></label>
        <label><span data-copy="member"></span><select id="member"></select></label>
        <label><span data-copy="due"></span><input id="due" type="date" min="0001-01-01" max="9999-12-31"></label>
        <label><span data-copy="project"></span><select id="project"></select></label>
        <label class="check"><input type="checkbox" id="cover"><span data-copy="cover"></span></label>
      </div>
      <p id="conflict" role="alert" hidden></p>
      <div class="actions">
        <button type="button" class="quiet danger" id="delete" data-label="delete"><span data-icon="trash"></span><span class="wide" data-copy="delete"></span></button>
        <button type="button" class="secondary" id="cancel" data-copy="cancel"></button>
        <button type="submit" class="primary" id="submit"></button>
      </div>
    </form>
  </dialog>
  <dialog id="confirm" aria-labelledby="confirm-title" aria-describedby="reason">
    <form method="dialog">
      <h2 id="confirm-title"></h2>
      <p id="reason"></p>
      <div class="actions">
        <button class="secondary" value="cancel" autofocus data-copy="cancel"></button>
        <button class="primary danger" value="ok" id="proceed"></button>
      </div>
    </form>
  </dialog>
  <div role="status" id="toast"></div>
`)
