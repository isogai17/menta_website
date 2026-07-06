(() => {
  const STORAGE_KEY = 'todo-app-tasks';
  const THEME_KEY = 'todo-app-theme';

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const listEl = document.getElementById('todo-list');
  const emptyMessage = document.getElementById('empty-message');
  const filterButtons = document.querySelectorAll('.filter-button');
  const taskCountEl = document.getElementById('task-count');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const themeToggle = document.getElementById('theme-toggle');
  const countEls = {
    all: document.getElementById('count-all'),
    active: document.getElementById('count-active'),
    completed: document.getElementById('count-completed'),
  };

  let tasks = loadTasks();
  let currentFilter = 'all';
  let editingId = null;

  // --- 永続化 ---

  function loadTasks() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.warn('保存に失敗しました:', e);
    }
  }

  // --- テーマ ---

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* noop */ }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (e) { /* noop */ }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }

  // --- タスク操作 ---

  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    tasks.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    });
    saveTasks();
    render();
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      render();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }

  function updateTaskText(id, text) {
    const trimmed = text.trim();
    const task = tasks.find((t) => t.id === id);
    if (task && trimmed) {
      task.text = trimmed;
      saveTasks();
    }
    editingId = null;
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    render();
  }

  function getFilteredTasks() {
    switch (currentFilter) {
      case 'active':
        return tasks.filter((t) => !t.completed);
      case 'completed':
        return tasks.filter((t) => t.completed);
      default:
        return tasks;
    }
  }

  // --- 描画 ---

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `「${task.text}」を完了にする`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    if (editingId === task.id) {
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'edit-input';
      editInput.value = task.text;
      editInput.maxLength = 200;
      editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') updateTaskText(task.id, editInput.value);
        if (e.key === 'Escape') {
          editingId = null;
          render();
        }
      });
      editInput.addEventListener('blur', () => {
        if (editingId === task.id) updateTaskText(task.id, editInput.value);
      });
      li.append(checkbox, editInput);
      requestAnimationFrame(() => {
        editInput.focus();
        editInput.select();
      });
      return li;
    }

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = task.text;
    span.title = 'クリックで完了切替 / ダブルクリックで編集';
    span.addEventListener('click', () => toggleTask(task.id));
    span.addEventListener('dblclick', () => {
      editingId = task.id;
      render();
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-button';
    deleteBtn.type = 'button';
    deleteBtn.textContent = '削除';
    deleteBtn.setAttribute('aria-label', `「${task.text}」を削除`);
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.append(checkbox, span, deleteBtn);
    return li;
  }

  function render() {
    const filtered = getFilteredTasks();
    listEl.innerHTML = '';
    filtered.forEach((task) => listEl.appendChild(createTaskElement(task)));

    const activeCount = tasks.filter((t) => !t.completed).length;
    const completedCount = tasks.length - activeCount;

    countEls.all.textContent = tasks.length;
    countEls.active.textContent = activeCount;
    countEls.completed.textContent = completedCount;
    taskCountEl.textContent = `${tasks.length} 件中 ${activeCount} 件が未完了`;

    clearCompletedBtn.style.visibility = completedCount > 0 ? 'visible' : 'hidden';

    const messages = {
      all: 'タスクはありません',
      active: '未完了のタスクはありません',
      completed: '完了済みのタスクはありません',
    };
    emptyMessage.textContent = messages[currentFilter];
    emptyMessage.classList.toggle('show', filtered.length === 0);
  }

  // --- イベント登録 ---

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(input.value);
    input.value = '';
    input.focus();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
      render();
    });
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  // 別タブでの変更を同期
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      tasks = loadTasks();
      render();
    }
  });

  initTheme();
  render();
})();
