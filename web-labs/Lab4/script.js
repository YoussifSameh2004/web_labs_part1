// ===== Task Manager Class (MVC Model & Controller) =====
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentSort = 'created';
        this.editingTaskId = null;
        this.loadFromLocalStorage();
    }

    // ===== Task CRUD Operations =====
    addTask(text) {
        if (!text.trim()) return;

        const task = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        this.tasks.unshift(task);
        this.saveToLocalStorage();
        return task;
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToLocalStorage();
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveToLocalStorage();
        }
    }

    updateTask(id, newText) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.text = newText.trim();
            this.saveToLocalStorage();
        }
    }

    // ===== Filter Operations =====
    setFilter(filter) {
        this.currentFilter = filter;
    }

    getFilteredTasks() {
        let filtered = this.tasks;

        if (this.currentFilter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (this.currentFilter === 'incomplete') {
            filtered = filtered.filter(task => !task.completed);
        }

        return this.getSortedTasks(filtered);
    }

    // ===== Sort Operations =====
    setSort(sort) {
        this.currentSort = sort;
    }

    getSortedTasks(tasks) {
        const sorted = [...tasks];

        if (this.currentSort === 'alphabetical') {
            sorted.sort((a, b) => a.text.localeCompare(b.text));
        }
        // 'created' is the default order (already in reverse chronological)

        return sorted;
    }

    // ===== Statistics =====
    getStats() {
        return {
            total: this.tasks.length,
            completed: this.tasks.filter(task => task.completed).length,
            remaining: this.tasks.filter(task => !task.completed).length
        };
    }

    // ===== LocalStorage Persistence =====
    saveToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('tasks');
        if (saved) {
            this.tasks = JSON.parse(saved);
        }
    }
}

// ===== View Class (MVC View) =====
class TaskView {
    constructor() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.tasksList = document.getElementById('tasksList');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.sortBtns = document.querySelectorAll('.sort-btn');
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.remainingTasksEl = document.getElementById('remainingTasks');
        this.editModal = document.getElementById('editModal');
        this.editInput = document.getElementById('editInput');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.saveBtn = document.getElementById('saveBtn');
    }

    // ===== Render Tasks =====
    renderTasks(tasks) {
        if (tasks.length === 0) {
            this.tasksList.innerHTML = '<div class="empty-state"><p>✨ No tasks yet. Add one to get started!</p></div>';
            return;
        }

        this.tasksList.innerHTML = tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="checkbox-wrapper task-checkbox" data-id="${task.id}"></div>
                <div class="task-text-wrapper">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-timestamp">${task.createdAt}</div>
                </div>
                <div class="task-actions">
                    <button class="btn-action btn-edit" data-id="${task.id}">✎</button>
                    <button class="btn-action btn-delete" data-id="${task.id}">✕</button>
                </div>
            </div>
        `).join('');
    }

    // ===== Update Statistics =====
    updateStats(stats) {
        this.totalTasksEl.textContent = stats.total;
        this.completedTasksEl.textContent = stats.completed;
        this.remainingTasksEl.textContent = stats.remaining;
    }

    // ===== Update Filter Button State =====
    setActiveFilter(filter) {
        this.filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
    }

    // ===== Update Sort Button State =====
    setActiveSort(sort) {
        this.sortBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.sort === sort) {
                btn.classList.add('active');
            }
        });
    }

    // ===== Modal Functions =====
    showEditModal(taskText) {
        this.editInput.value = taskText;
        this.editModal.classList.add('active');
        this.editInput.focus();
        this.editInput.select();
    }

    hideEditModal() {
        this.editModal.classList.remove('active');
        this.editInput.value = '';
    }

    getInputValue() {
        return this.taskInput.value;
    }

    clearInput() {
        this.taskInput.value = '';
        this.taskInput.focus();
    }

    getEditValue() {
        return this.editInput.value;
    }

    // ===== Utility Function =====
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// ===== Controller Class (MVC Controller) =====
class AppController {
    constructor(taskManager, taskView) {
        this.taskManager = taskManager;
        this.taskView = taskView;
        this.init();
    }

    init() {
        this.render();
        this.attachEventListeners();
    }

    // ===== Event Listeners =====
    attachEventListeners() {
        // Add task
        this.taskView.addBtn.addEventListener('click', () => this.handleAddTask());
        this.taskView.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddTask();
        });

        // Filter buttons
        this.taskView.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleFilter(btn.dataset.filter));
        });

        // Sort buttons
        this.taskView.sortBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleSort(btn.dataset.sort));
        });

        // Task actions (delegated)
        this.taskView.tasksList.addEventListener('click', (e) => {
            if (e.target.classList.contains('task-checkbox')) {
                this.handleToggleTask(parseInt(e.target.dataset.id));
            }
            if (e.target.classList.contains('btn-delete')) {
                this.handleDeleteTask(parseInt(e.target.dataset.id));
            }
            if (e.target.classList.contains('btn-edit')) {
                this.handleEditTask(parseInt(e.target.dataset.id));
            }
        });

        // Modal buttons
        this.taskView.cancelBtn.addEventListener('click', () => this.taskView.hideEditModal());
        this.taskView.saveBtn.addEventListener('click', () => this.handleSaveEdit());
        this.taskView.editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSaveEdit();
        });

        // Close modal on background click
        this.taskView.editModal.addEventListener('click', (e) => {
            if (e.target === this.taskView.editModal) {
                this.taskView.hideEditModal();
            }
        });
    }

    // ===== Handler Methods =====
    handleAddTask() {
        const text = this.taskView.getInputValue();
        if (text.trim()) {
            this.taskManager.addTask(text);
            this.taskView.clearInput();
            this.render();
        }
    }

    handleToggleTask(id) {
        this.taskManager.toggleTask(id);
        this.render();
    }

    handleDeleteTask(id) {
        this.taskManager.deleteTask(id);
        this.render();
    }

    handleEditTask(id) {
        this.taskManager.editingTaskId = id;
        const task = this.taskManager.tasks.find(t => t.id === id);
        if (task) {
            this.taskView.showEditModal(task.text);
        }
    }

    handleSaveEdit() {
        const newText = this.taskView.getEditValue();
        if (newText.trim() && this.taskManager.editingTaskId) {
            this.taskManager.updateTask(this.taskManager.editingTaskId, newText);
            this.taskView.hideEditModal();
            this.taskManager.editingTaskId = null;
            this.render();
        }
    }

    handleFilter(filter) {
        this.taskManager.setFilter(filter);
        this.taskView.setActiveFilter(filter);
        this.render();
    }

    handleSort(sort) {
        this.taskManager.setSort(sort);
        this.taskView.setActiveSort(sort);
        this.render();
    }

    // ===== Render Function =====
    render() {
        const filteredTasks = this.taskManager.getFilteredTasks();
        const stats = this.taskManager.getStats();
        
        this.taskView.renderTasks(filteredTasks);
        this.taskView.updateStats(stats);
    }
}

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    const taskView = new TaskView();
    const appController = new AppController(taskManager, taskView);
});
