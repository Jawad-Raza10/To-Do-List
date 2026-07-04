// App Logic - ZenithTask

// Application State
let state = {
  tasks: [],
  filters: {
    search: '',
    status: 'all', // all, active, completed, overdue
    category: 'all',
    priority: 'all',
    sortBy: 'created-desc' // created-desc, created-asc, due-asc, priority-desc
  },
  tempSubtasks: [], // Subtasks being created in the form
  taskToDelete: null, // ID of the task marked for deletion
  isEditing: false
};

// DOM Elements
const elements = {
  currentDate: document.getElementById('current-date'),
  toggleFormBtn: document.getElementById('toggle-form-btn'),
  taskCreator: document.getElementById('task-creator'),
  taskForm: document.getElementById('task-form'),
  formTitle: document.getElementById('form-title'),
  editTaskId: document.getElementById('edit-task-id'),
  taskTitle: document.getElementById('task-title'),
  taskDesc: document.getElementById('task-desc'),
  taskPriority: document.getElementById('task-priority'),
  taskCategory: document.getElementById('task-category'),
  taskDue: document.getElementById('task-due'),
  tempSubtaskInput: document.getElementById('temp-subtask-input'),
  addTempSubtaskBtn: document.getElementById('add-temp-subtask-btn'),
  tempSubtasksList: document.getElementById('temp-subtasks-list'),
  cancelTaskBtn: document.getElementById('cancel-task-btn'),
  closeCreatorBtn: document.getElementById('close-creator-btn'),
  saveTaskBtn: document.getElementById('save-task-btn'),
  
  searchInput: document.getElementById('search-input'),
  clearSearchBtn: document.getElementById('clear-search-btn'),
  filterTabs: document.querySelectorAll('.filter-tab'),
  filterCategory: document.getElementById('filter-category'),
  filterPriority: document.getElementById('filter-priority'),
  sortBy: document.getElementById('sort-by'),
  tasksContainer: document.getElementById('tasks-container'),
  emptyState: document.getElementById('empty-state'),
  emptyStateBtn: document.getElementById('empty-state-btn'),
  
  statTotal: document.getElementById('stat-total'),
  statActive: document.getElementById('stat-active'),
  statCompleted: document.getElementById('stat-completed'),
  statOverdue: document.getElementById('stat-overdue'),
  completionPercentage: document.getElementById('completion-percentage'),
  progressCircle: document.getElementById('progress-circle'),
  dashboardSubtitle: document.getElementById('dashboard-subtitle'),
  
  confirmModal: document.getElementById('confirm-modal'),
  modalCancelBtn: document.getElementById('modal-cancel-btn'),
  modalConfirmBtn: document.getElementById('modal-confirm-btn'),
  toastContainer: document.getElementById('toast-container'),
  particleCanvas: document.getElementById('particle-canvas')
};

// SVG Icons Constants
const SVGS = {
  chevronDown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
  edit: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
  trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`
};

// Canvas & Particle Setup
const ctx = elements.particleCanvas.getContext('2d');
let particles = [];

// Initialize Canvas Size
function resizeCanvas() {
  elements.particleCanvas.width = window.innerWidth;
  elements.particleCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- 1. LOCAL STORAGE & DATA HANDLING ---

// Save state to localStorage
function saveToLocalStorage() {
  localStorage.setItem('zenith_tasks', JSON.stringify(state.tasks));
}

// Load state from localStorage
function loadFromLocalStorage() {
  const localData = localStorage.getItem('zenith_tasks');
  if (localData) {
    state.tasks = JSON.parse(localData);
  } else {
    // Demo tasks for first time load
    state.tasks = [
      {
        id: 'demo-1',
        title: 'Welcome to ZenithTask 🚀',
        description: 'This is a premium, glassmorphism productivity dashboard. Try exploring tags, priorities, or clicking this card to expand it!',
        priority: 'high',
        category: 'Personal',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16), // Due in 2 days
        completed: false,
        subtasks: [
          { id: 'sub-1', text: 'Create a new task by clicking the "+ New Task" button', completed: true },
          { id: 'sub-2', text: 'Toggle a subtask check box to see the progress bar move', completed: false },
          { id: 'sub-3', text: 'Filter or sort your dashboard items using the toolbar', completed: false }
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: 'demo-2',
        title: 'Weekly grocery checklist 🛒',
        description: 'Restock the pantry for healthy weekly meals.',
        priority: 'medium',
        category: 'Shopping',
        dueDate: new Date(Date.now() - 3600000).toISOString().slice(0, 16), // Overdue by 1 hour
        completed: false,
        subtasks: [
          { id: 'sub-4', text: 'Avocados & leafy greens', completed: true },
          { id: 'sub-5', text: 'Oat milk & organic honey', completed: true }
        ],
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'demo-3',
        title: 'Schedule dentist appointment 🦷',
        description: 'Routine checkup and cleaning.',
        priority: 'low',
        category: 'Health',
        dueDate: '',
        completed: true,
        subtasks: [],
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      }
    ];
    saveToLocalStorage();
  }
}

// --- 2. HELPERS & FORMATTERS ---

// Format date helper
function updateHeaderDate() {
  const options = { weekday: 'long', month: 'short', day: 'numeric' };
  elements.currentDate.textContent = new Date().toLocaleDateString('en-US', options);
}

// Check if task is overdue
function isTaskOverdue(task) {
  if (task.completed || !task.dueDate) return false;
  return new Date(task.dueDate) < new Date();
}

// Format relative due date
function formatDueDate(dueDateStr) {
  if (!dueDateStr) return '';
  const dueDate = new Date(dueDateStr);
  const now = new Date();
  
  const diffTime = dueDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  const dateOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  const formattedAbsolute = dueDate.toLocaleDateString('en-US', dateOptions);

  if (diffTime < 0) {
    // Overdue
    const absDiff = Math.abs(diffTime);
    const hours = Math.floor(absDiff / (1000 * 60 * 60));
    if (hours < 24) {
      return `Overdue by ${hours || 1}h ago`;
    }
    return `Overdue (${Math.floor(hours/24)}d ago)`;
  } else {
    // Future due
    const hours = Math.floor(diffTime / (1000 * 60 * 60));
    if (hours < 1) {
      return `Due in ${Math.max(1, Math.floor(diffTime / (1000 * 60)))}m`;
    }
    if (hours < 24) {
      return `Due in ${hours}h`;
    }
    if (diffDays === 1) {
      return `Due tomorrow at ${dueDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return `Due ${formattedAbsolute}`;
  }
}

// Priority values for sorting
const priorityWeight = {
  high: 3,
  medium: 2,
  low: 1
};

// --- 3. TOAST SYSTEM ---

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '';
  switch(type) {
    case 'success':
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      break;
    case 'info':
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
      break;
    case 'warning':
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
      break;
    case 'danger':
      icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
      break;
  }
  
  toast.innerHTML = `
    <div class="toast-icon-wrapper">${icon}</div>
    <span>${message}</span>
    <button class="toast-close" aria-label="Dismiss toast">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;
  
  elements.toastContainer.appendChild(toast);
  
  // Close handler
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  });
  
  // Auto-remove
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

// --- 4. PARTICLE BURST (CONFETTI) ---

class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 6 + 4;
    this.speedX = Math.random() * 8 - 4;
    this.speedY = Math.random() * -10 - 2;
    this.color = `hsl(${Math.random() * 360}, 85%, 65%)`;
    this.gravity = 0.35;
    this.opacity = 1;
    this.fade = Math.random() * 0.015 + 0.015;
  }

  update() {
    this.speedY += this.gravity;
    this.x += this.speedX;
    this.y += this.speedY;
    this.opacity -= this.fade;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function spawnParticles(x, y) {
  // Cap active particles to prevent lag
  if (particles.length > 300) {
    particles = particles.slice(150);
  }
  for (let i = 0; i < 40; i++) {
    particles.push(new Particle(x, y));
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, elements.particleCanvas.width, elements.particleCanvas.height);
  
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    
    if (particles[i].opacity <= 0) {
      particles.splice(i, 1);
    }
  }
  
  requestAnimationFrame(animateParticles);
}
// Start particle animation loop
requestAnimationFrame(animateParticles);

// --- 5. STATS CALCULATIONS ---

function updateDashboardStats() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const active = total - completed;
  
  // Calculate overdue tasks (only active, and date has passed)
  const overdue = state.tasks.filter(isTaskOverdue).length;
  
  // Update numbers
  elements.statTotal.textContent = total;
  elements.statActive.textContent = active;
  elements.statCompleted.textContent = completed;
  elements.statOverdue.textContent = overdue;
  
  // Overdue status glow highlight
  const overdueCard = elements.statOverdue.closest('.stat-card');
  if (overdue > 0) {
    overdueCard.style.borderColor = 'rgba(239, 68, 68, 0.2)';
    overdueCard.style.boxShadow = '0 0 10px rgba(239, 68, 68, 0.1)';
  } else {
    overdueCard.style.borderColor = '';
    overdueCard.style.boxShadow = '';
  }
  
  // Update Radial Circle Progress
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  elements.completionPercentage.textContent = `${percentage}%`;
  
  // SVG Circumference = 2 * PI * r = 2 * 3.14159 * 50 = 314.16
  const circumference = 314.16;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  elements.progressCircle.style.strokeDashoffset = strokeDashoffset;
  
  // Dynamic dashboard subtitle text based on performance
  if (total === 0) {
    elements.dashboardSubtitle.textContent = "Start by creating a brand new task!";
  } else if (percentage === 100) {
    elements.dashboardSubtitle.textContent = "Perfect! You've crushed all your goals! 🎉";
  } else if (percentage >= 70) {
    elements.dashboardSubtitle.textContent = "Outstanding progress! You're almost done.";
  } else if (percentage >= 40) {
    elements.dashboardSubtitle.textContent = "Keep going, you're making steady headway!";
  } else {
    elements.dashboardSubtitle.textContent = "Let's check off some items today!";
  }
}

// --- 6. FORM & DRAWER UI TOGGLES ---

function openCreatorDrawer(editMode = false) {
  elements.taskCreator.classList.remove('hidden');
  elements.taskCreator.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  
  if (!editMode) {
    elements.formTitle.textContent = 'Create New Task';
    elements.saveTaskBtn.textContent = 'Create Task';
    elements.taskForm.reset();
    elements.editTaskId.value = '';
    state.tempSubtasks = [];
    renderTempSubtasks();
  }
  
  elements.toggleFormBtn.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
    <span>Close Drawer</span>
  `;
}

function closeCreatorDrawer() {
  elements.taskCreator.classList.add('hidden');
  elements.taskForm.reset();
  elements.editTaskId.value = '';
  state.tempSubtasks = [];
  state.isEditing = false;
  
  elements.toggleFormBtn.innerHTML = `
    ${SVGS.plus}
    <span>New Task</span>
  `;
}

elements.toggleFormBtn.addEventListener('click', () => {
  if (elements.taskCreator.classList.contains('hidden')) {
    openCreatorDrawer();
  } else {
    closeCreatorDrawer();
  }
});

elements.cancelTaskBtn.addEventListener('click', closeCreatorDrawer);
elements.closeCreatorBtn.addEventListener('click', closeCreatorDrawer);

// --- 7. FORM SUBTASK CREATION SYSTEM ---

function renderTempSubtasks() {
  elements.tempSubtasksList.innerHTML = '';
  state.tempSubtasks.forEach((sub, index) => {
    const li = document.createElement('li');
    li.className = 'temp-subtask-item';
    li.innerHTML = `
      <span>${sub}</span>
      <button type="button" class="icon-btn remove-temp-subtask" data-index="${index}" aria-label="Delete subtask">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;
    elements.tempSubtasksList.appendChild(li);
  });
  
  // Bind remove handlers
  elements.tempSubtasksList.querySelectorAll('.remove-temp-subtask').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.dataset.index);
      state.tempSubtasks.splice(idx, 1);
      renderTempSubtasks();
    });
  });
}

function addTempSubtask() {
  const text = elements.tempSubtaskInput.value.trim();
  if (text) {
    state.tempSubtasks.push(text);
    elements.tempSubtaskInput.value = '';
    renderTempSubtasks();
    elements.tempSubtaskInput.focus();
  }
}

elements.addTempSubtaskBtn.addEventListener('click', addTempSubtask);
elements.tempSubtaskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addTempSubtask();
  }
});

// --- 8. TASK CRUD ACTIONS ---

// Submit Form (Save / Create)
elements.taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const id = elements.editTaskId.value;
  const title = elements.taskTitle.value.trim();
  const description = elements.taskDesc.value.trim();
  const priority = elements.taskPriority.value;
  const category = elements.taskCategory.value;
  const dueDate = elements.taskDue.value;
  
  if (!title) return;
  
  if (id) {
    // Edit existing task
    const taskIndex = state.tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
      state.tasks[taskIndex].title = title;
      state.tasks[taskIndex].description = description;
      state.tasks[taskIndex].priority = priority;
      state.tasks[taskIndex].category = category;
      state.tasks[taskIndex].dueDate = dueDate;
      
      // Merge new subtasks (if any created in the temporary edit view)
      state.tempSubtasks.forEach(text => {
        state.tasks[taskIndex].subtasks.push({
          id: 'sub-' + Date.now() + Math.random().toString(36).substr(2, 5),
          text: text,
          completed: false
        });
      });
      
      showToast('Task updated successfully!', 'info');
    }
  } else {
    // Create new task
    const newTask = {
      id: 'task-' + Date.now() + Math.random().toString(36).substr(2, 5),
      title: title,
      description: description,
      priority: priority,
      category: category,
      dueDate: dueDate,
      completed: false,
      subtasks: state.tempSubtasks.map(text => ({
        id: 'sub-' + Date.now() + Math.random().toString(36).substr(2, 5),
        text: text,
        completed: false
      })),
      createdAt: new Date().toISOString()
    };
    
    state.tasks.push(newTask);
    showToast('New task created!', 'success');
  }
  
  saveToLocalStorage();
  closeCreatorDrawer();
  renderTasks();
  updateDashboardStats();
});

// Edit Task Trigger
function editTask(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  
  state.isEditing = true;
  openCreatorDrawer(true);
  
  elements.formTitle.textContent = 'Edit Task Details';
  elements.saveTaskBtn.textContent = 'Save Changes';
  
  elements.editTaskId.value = task.id;
  elements.taskTitle.value = task.title;
  elements.taskDesc.value = task.description;
  elements.taskPriority.value = task.priority;
  elements.taskCategory.value = task.category;
  elements.taskDue.value = task.dueDate;
  
  // We'll show temporary subtasks block, ready to append more
  state.tempSubtasks = [];
  renderTempSubtasks();
}

// Delete Task Confirmation Modal
function requestDeleteTask(taskId) {
  state.taskToDelete = taskId;
  elements.confirmModal.classList.remove('hidden');
}

elements.modalCancelBtn.addEventListener('click', () => {
  state.taskToDelete = null;
  elements.confirmModal.classList.add('hidden');
});

elements.modalConfirmBtn.addEventListener('click', () => {
  if (state.taskToDelete) {
    state.tasks = state.tasks.filter(t => t.id !== state.taskToDelete);
    saveToLocalStorage();
    renderTasks();
    updateDashboardStats();
    showToast('Task deleted successfully', 'danger');
  }
  state.taskToDelete = null;
  elements.confirmModal.classList.add('hidden');
});

// Toggle Task Main Checked State
function toggleTaskCompletion(taskId, clientX, clientY) {
  const taskIndex = state.tasks.findIndex(t => t.id === taskId);
  if (taskIndex === -1) return;
  
  const newState = !state.tasks[taskIndex].completed;
  state.tasks[taskIndex].completed = newState;
  
  // Mark all subtasks matching the main task status
  state.tasks[taskIndex].subtasks.forEach(s => s.completed = newState);
  
  saveToLocalStorage();
  updateDashboardStats();
  
  // Trigger particle effect if task completed
  if (newState) {
    showToast(`"${state.tasks[taskIndex].title}" completed! ✨`);
    if (clientX && clientY) {
      spawnParticles(clientX, clientY);
    } else {
      // Fallback to center screen if no click coordinates
      spawnParticles(window.innerWidth / 2, window.innerHeight / 2);
    }
  }
  
  // Render task list with a small delay for checklist visuals
  renderTasks();
}

// Toggle Subtask Checked State
function toggleSubtaskCompletion(taskId, subtaskId) {
  const taskIndex = state.tasks.findIndex(t => t.id === taskId);
  if (taskIndex === -1) return;
  
  const subIndex = state.tasks[taskIndex].subtasks.findIndex(s => s.id === subtaskId);
  if (subIndex === -1) return;
  
  state.tasks[taskIndex].subtasks[subIndex].completed = !state.tasks[taskIndex].subtasks[subIndex].completed;
  
  // Auto-complete main task if all subtasks are finished
  const allSubtasksDone = state.tasks[taskIndex].subtasks.length > 0 && 
                          state.tasks[taskIndex].subtasks.every(s => s.completed);
  
  // Auto-uncomplete main task if we unchecked a subtask and task was marked completed
  if (!allSubtasksDone && state.tasks[taskIndex].completed) {
    state.tasks[taskIndex].completed = false;
  } else if (allSubtasksDone && !state.tasks[taskIndex].completed) {
    state.tasks[taskIndex].completed = true;
    showToast(`All checklist goals completed! ✨`);
    spawnParticles(window.innerWidth / 2, window.innerHeight / 2);
  }
  
  saveToLocalStorage();
  updateDashboardStats();
  renderTasks();
}

// Add Subtask Inside Existing Task Card
function addSubtaskInCard(taskId, text) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || !text) return;
  
  task.subtasks.push({
    id: 'sub-' + Date.now() + Math.random().toString(36).substr(2, 5),
    text: text,
    completed: false
  });
  
  // Uncheck main task if it was completed when a new subtask is added
  if (task.completed) {
    task.completed = false;
  }
  
  saveToLocalStorage();
  updateDashboardStats();
  renderTasks();
}

// --- 9. FILTERS & SORTING LOGIC ---

// Bind filter tab clicks
elements.filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    elements.filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.filters.status = tab.dataset.filter;
    renderTasks();
  });
});

// Category Filter Dropdown
elements.filterCategory.addEventListener('change', (e) => {
  state.filters.category = e.target.value;
  renderTasks();
});

// Priority Filter Dropdown
elements.filterPriority.addEventListener('change', (e) => {
  state.filters.priority = e.target.value;
  renderTasks();
});

// Sort Dropdown
elements.sortBy.addEventListener('change', (e) => {
  state.filters.sortBy = e.target.value;
  renderTasks();
});

// Search inputs
elements.searchInput.addEventListener('input', (e) => {
  state.filters.search = e.target.value.toLowerCase().trim();
  if (state.filters.search) {
    elements.clearSearchBtn.classList.remove('hidden');
  } else {
    elements.clearSearchBtn.classList.add('hidden');
  }
  renderTasks();
});

elements.clearSearchBtn.addEventListener('click', () => {
  elements.searchInput.value = '';
  state.filters.search = '';
  elements.clearSearchBtn.classList.add('hidden');
  renderTasks();
});

// Reset empty state click
elements.emptyStateBtn.addEventListener('click', () => {
  openCreatorDrawer();
});

// --- 10. TASK RENDER ENGINE ---

function renderTasks() {
  elements.tasksContainer.innerHTML = '';
  
  // Get active expanded state mappings so we don't collapse cards on re-render
  const expandedCardIds = Array.from(document.querySelectorAll('.task-card.expanded')).map(card => card.dataset.id);
  
  // Apply filtering rules
  let filteredTasks = state.tasks.filter(task => {
    // 1. Text Search matching title or description
    const matchesSearch = task.title.toLowerCase().includes(state.filters.search) || 
                          task.description.toLowerCase().includes(state.filters.search);
                          
    // 2. Status check
    let matchesStatus = true;
    if (state.filters.status === 'active') {
      matchesStatus = !task.completed;
    } else if (state.filters.status === 'completed') {
      matchesStatus = task.completed;
    } else if (state.filters.status === 'overdue') {
      matchesStatus = isTaskOverdue(task);
    }
    
    // 3. Category matching
    const matchesCategory = state.filters.category === 'all' || task.category === state.filters.category;
    
    // 4. Priority matching
    const matchesPriority = state.filters.priority === 'all' || task.priority === state.filters.priority;
    
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });
  
  // Apply sorting rules
  filteredTasks.sort((a, b) => {
    switch (state.filters.sortBy) {
      case 'created-desc':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'created-asc':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'due-asc':
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      case 'priority-desc':
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      default:
        return 0;
    }
  });
  
  // Manage Empty State Display
  if (filteredTasks.length === 0) {
    elements.emptyState.style.display = 'flex';
    return;
  } else {
    elements.emptyState.style.display = 'none';
  }
  
  // Build task card fragment
  filteredTasks.forEach(task => {
    const card = document.createElement('div');
    card.className = `task-card glass-card priority-${task.priority} ${task.completed ? 'task-completed' : ''}`;
    card.dataset.id = task.id;
    
    // Check if it was expanded previously
    if (expandedCardIds.includes(task.id)) {
      card.classList.add('expanded');
    }
    
    // Compute subtask progress
    const totalSub = task.subtasks.length;
    const completedSub = task.subtasks.filter(s => s.completed).length;
    const subPercentage = totalSub === 0 ? 0 : Math.round((completedSub / totalSub) * 100);
    
    // Build subtask list nodes
    let subtaskItemsHTML = '';
    task.subtasks.forEach(sub => {
      subtaskItemsHTML += `
        <li class="subtask-item">
          <label class="subtask-checkbox">
            <input type="checkbox" class="subtask-toggle" data-task-id="${task.id}" data-sub-id="${sub.id}" ${sub.completed ? 'checked' : ''}>
            <span class="subtask-checkmark"></span>
            <span>${sub.text}</span>
          </label>
        </li>
      `;
    });
    
    const formattedDue = formatDueDate(task.dueDate);
    const isOverdue = isTaskOverdue(task);
    
    // Header Info template
    card.innerHTML = `
      <div class="task-card-header">
        <label class="checkbox-container">
          <input type="checkbox" class="task-toggle" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
        
        <div class="task-title-group">
          <span class="task-title">${task.title}</span>
          <div class="task-meta">
            <span class="badge badge-priority-${task.priority}">${task.priority}</span>
            <span class="badge badge-category">${task.category}</span>
            ${formattedDue ? `
              <span class="time-indicator ${isOverdue ? 'overdue' : ''}">
                ${SVGS.clock}
                <span>${formattedDue}</span>
              </span>
            ` : ''}
          </div>
        </div>
        
        <div class="task-actions">
          <button class="icon-btn btn-expand" aria-label="Toggle details">
            ${SVGS.chevronDown}
          </button>
        </div>
      </div>
      
      <div class="task-card-body">
        ${task.description ? `<p class="task-desc">${task.description}</p>` : ''}
        
        <!-- Checklist Subtask Component -->
        <div class="subtasks-section">
          <div class="subtasks-progress-bar">
            <span>Checklist</span>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${subPercentage}%"></div>
            </div>
            <span>${completedSub}/${totalSub}</span>
          </div>
          <ul class="subtasks-list">
            ${subtaskItemsHTML}
          </ul>
          
          <div class="add-subtask-row">
            <input type="text" class="in-card-subtask-input" placeholder="Add checklist target..." data-task-id="${task.id}">
            <button class="btn btn-secondary btn-small btn-add-in-card-subtask" data-task-id="${task.id}" type="button">Add</button>
          </div>
        </div>
        
        <!-- Action Row -->
        <div class="card-actions-row">
          <button class="btn btn-secondary btn-small edit-task-btn" data-id="${task.id}">
            ${SVGS.edit}
            <span>Edit</span>
          </button>
          <button class="btn btn-danger btn-small delete-task-btn" data-id="${task.id}">
            ${SVGS.trash}
            <span>Delete</span>
          </button>
        </div>
      </div>
    `;
    
    // Event listeners inside card
    
    // Toggle task checkbox click (with coordinates for confetti burst)
    const mainCheckbox = card.querySelector('.task-toggle');
    mainCheckbox.addEventListener('click', (e) => {
      // Prevents card expand triggers on checkbox click
      e.stopPropagation();
    });
    mainCheckbox.addEventListener('change', (e) => {
      const rect = mainCheckbox.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      toggleTaskCompletion(task.id, x, y);
    });

    // Expand Card event
    const headerElement = card.querySelector('.task-card-header');
    headerElement.addEventListener('click', (e) => {
      // Ignore click if it came from interactive button
      if (e.target.closest('.icon-btn') || e.target.closest('.checkbox-container')) return;
      card.classList.toggle('expanded');
    });
    
    card.querySelector('.btn-expand').addEventListener('click', () => {
      card.classList.toggle('expanded');
    });

    // Subtask toggles
    card.querySelectorAll('.subtask-toggle').forEach(chk => {
      chk.addEventListener('change', () => {
        toggleSubtaskCompletion(task.id, chk.dataset.subId);
      });
    });

    // In-card subtask add
    const subtaskIn = card.querySelector('.in-card-subtask-input');
    const subtaskAddBtn = card.querySelector('.btn-add-in-card-subtask');
    
    const triggerAddSub = () => {
      const text = subtaskIn.value.trim();
      if (text) {
        addSubtaskInCard(task.id, text);
      }
    };

    subtaskAddBtn.addEventListener('click', triggerAddSub);
    subtaskIn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerAddSub();
      }
    });

    // Edit button
    card.querySelector('.edit-task-btn').addEventListener('click', () => {
      editTask(task.id);
    });

    // Delete button
    card.querySelector('.delete-task-btn').addEventListener('click', () => {
      requestDeleteTask(task.id);
    });
    
    elements.tasksContainer.appendChild(card);
  });
}

// --- 11. APPLICATION INITIALIZER ---

function init() {
  updateHeaderDate();
  loadFromLocalStorage();
  renderTasks();
  updateDashboardStats();
  
  // Set interval to update date/time calculations (such as overdue tags relative text) every minute
  setInterval(() => {
    updateHeaderDate();
    renderTasks();
    updateDashboardStats();
  }, 60000);
  
  showToast('ZenithTask Loaded! Stay productive.', 'info');
}

// Launch app
init();
