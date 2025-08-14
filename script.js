
const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const deleteAllBtn = document.getElementById('deleteAllBtn');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Initialize UI
tasks.forEach(renderTask);

// Create modal for delete confirmation
const modal = document.createElement('div');
modal.className = 'modal';
modal.innerHTML = `
  <div class="modal-content">
    <h2>Delete All Tasks</h2>
    <p>Are you sure you want to delete all tasks? This action cannot be undone.</p>
    <div class="modal-buttons">
      <button class="confirm-btn">Yes, Delete All</button>
      <button class="cancel-btn">Cancel</button>
    </div>
  </div>
`;
document.body.appendChild(modal);

// Add new task
addBtn.addEventListener('click', () => {
  const text = taskInput.value.trim();
  if (!text) return;
  
  const task = { 
    id: Date.now(), 
    text, 
    completed: false,
    priority: false,
    dueDate: dateInput.value || null
  };
  
  tasks.push(task);
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTask(task);
  taskInput.value = '';
  dateInput.value = '';
});

// Delete all tasks
deleteAllBtn.addEventListener('click', () => {
  modal.style.display = 'block';
});

// Modal event listeners
modal.querySelector('.confirm-btn').addEventListener('click', () => {
  tasks = [];
  localStorage.setItem('tasks', JSON.stringify(tasks));
  taskList.innerHTML = '';
  modal.style.display = 'none';
});

modal.querySelector('.cancel-btn').addEventListener('click', () => {
  modal.style.display = 'none';
});

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.style.display = 'none';
  }
});

// Render a single task
function renderTask(task) {
  const li = document.createElement('li');
  li.dataset.id = task.id;

  if (task.priority) {
    li.classList.add('priority');
  }

  const taskContent = document.createElement('div');
  taskContent.className = 'task-content';

  const taskText = document.createElement('span');
  taskText.className = 'task-text';
  taskText.textContent = task.text;

  taskContent.appendChild(taskText);

  if (task.dueDate) {
    const taskDate = document.createElement('div');
    taskDate.className = 'task-date';
    const date = new Date(task.dueDate);
    taskDate.textContent = `Due: ${date.toLocaleDateString()}`;
    taskContent.appendChild(taskDate);
  }

  if (task.completed) {
    li.classList.add('completed');
  }

  const completeBtn = document.createElement('button');
  completeBtn.textContent = task.completed ? 'Undo' : 'Complete';

  const priorityBtn = document.createElement('button');
  priorityBtn.textContent = task.priority ? 'Unpriority' : 'Priority';
  priorityBtn.className = task.priority ? 'priority-btn' : '';

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'Delete';

  li.append(taskContent, completeBtn, priorityBtn, deleteBtn);
  taskList.appendChild(li);

  // Sort tasks - priority tasks first
  sortTasks();

  // Toggle complete
  completeBtn.addEventListener('click', () => {
    task.completed = !task.completed;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    li.classList.toggle('completed');
    completeBtn.textContent = task.completed ? 'Undo' : 'Complete';
  });

  // Toggle priority
  priorityBtn.addEventListener('click', () => {
    task.priority = !task.priority;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    li.classList.toggle('priority');
    priorityBtn.textContent = task.priority ? 'Unpriority' : 'Priority';
    priorityBtn.className = task.priority ? 'priority-btn' : '';
    sortTasks();
  });

  // Delete task
  deleteBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => t.id !== task.id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    li.remove();
  });
}

// Sort tasks to show priority tasks first
function sortTasks() {
  const taskItems = Array.from(taskList.children);
  taskItems.sort((a, b) => {
    const aTask = tasks.find(t => t.id == a.dataset.id);
    const bTask = tasks.find(t => t.id == b.dataset.id);
    
    if (aTask.priority && !bTask.priority) return -1;
    if (!aTask.priority && bTask.priority) return 1;
    return 0;
  });
  
  taskItems.forEach(item => taskList.appendChild(item));
}
