(() => {
  const STORAGE_KEY = 'todo-app-tasks';

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const listEl = document.getElementById('todo-list');
  const emptyMessage = document.getElementById('empty-message');
  const filterButtons = document.querySelectorAll('.filter-button');
  const taskCountEl = document.getElementById('task-count');
  const clearCompletedBtn = document.getElementById('clear-completed');

  let tasks = loadTasks();
  let currentFilter = 'all';

  function loadTasks() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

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

  function render() {
    const filtered = getFilteredTasks();
    listEl.innerHTML = '';

    filtered.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (task.completed ? ' completed' : '');
      li.dataset.id = task.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-checkbox';
      checkbox.checked = task.completed;
      checkbox.addEventListener('change', () => toggleTask(task.id));

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = task.text;
      span.addEventListener('click', () => toggleTask(task.id));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-button';
      deleteBtn.type = 'button';
      deleteBtn.textContent = '削除';
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      li.append(checkbox, span, deleteBtn);
      listEl.appendChild(li);
    });

    emptyMessage.classList.toggle('show', filtered.length === 0);

    const activeCount = tasks.filter((t) => !t.completed).length;
    const completedCount = tasks.length - activeCount;
    taskCountEl.textContent = `${tasks.length} 件中 ${activeCount} 件が未完了`;

    clearCompletedBtn.style.visibility = completedCount > 0 ? 'visible' : 'hidden';

    if (currentFilter === 'all' && tasks.length === 0) {
      emptyMessage.textContent = 'タスクはありません';
    } else if (currentFilter === 'active' && filtered.length === 0) {
      emptyMessage.textContent = '未完了のタスクはありません';
    } else if (currentFilter === 'completed' && filtered.length === 0) {
      emptyMessage.textContent = '完了済みのタスクはありません';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(input.value);
    input.value = '';
    input.focus();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
      render();
    });
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      tasks = loadTasks();
      render();
    }
  });

  render();
})();
