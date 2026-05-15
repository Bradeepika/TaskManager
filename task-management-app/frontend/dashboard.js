// Check authentication
const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
if (!currentUser) {
    window.location.href = 'index.html';
}

// Display user name
document.getElementById('userName').textContent = `Welcome, ${currentUser.name}`;

// Tasks storage - starts empty!
let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`)) || [];
let currentFilter = 'all';

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(`tasks_${currentUser.id}`, JSON.stringify(tasks));
    updateStats();
    renderTasks();
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
}

// Add new task - NO DESCRIPTION
document.getElementById('addTaskForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDueDate').value;
    
    // Only add if title is not empty
    if (title) {
        const newTask = {
            id: Date.now(),
            title: title,
            priority: priority,
            dueDate: dueDate || '',
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.unshift(newTask);
        saveTasks();
        
        // Clear form
        document.getElementById('taskTitle').value = '';
        document.getElementById('taskPriority').value = 'medium';
        document.getElementById('taskDueDate').value = '';
    }
});

// Render tasks based on filter
function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    let filteredTasks = tasks;
    
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 20px;"></div>
                <p style="font-size: 18px;">No tasks yet!</p>
                <p style="font-size: 14px; margin-top: 10px;">Add your first task above</p>
            </div>
        `;
        return;
    }
    
    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-card priority-${task.priority} ${task.completed ? 'completed' : ''}" style="background: #f9f9f9; padding: 15px; margin-bottom: 10px; border-radius: 8px; border-left: 4px solid ${task.priority === 'high' ? '#dc3545' : task.priority === 'medium' ? '#ffc107' : '#28a745'};">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <strong style="font-size: 16px;">${escapeHtml(task.title)}</strong>
                <span style="padding: 2px 8px; border-radius: 4px; font-size: 12px; background: ${task.priority === 'high' ? '#dc3545' : task.priority === 'medium' ? '#ffc107' : '#28a745'}; color: ${task.priority === 'medium' ? '#000' : '#fff'};">${task.priority.toUpperCase()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="font-size: 12px; color: #999;">${task.dueDate ? '📅 Due: ' + formatDate(task.dueDate) : '📅 No due date'}</div>
                <div>
                    <button onclick="toggleComplete(${task.id})" style="background: #28a745; color: white; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer; margin-right: 5px; font-size: 12px;">
                        ${task.completed ? '↺ Undo' : '✓ Complete'}
                    </button>
                    <button onclick="editTask(${task.id})" style="background: #007bff; color: white; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer; margin-right: 5px; font-size: 12px;">
                        ✏️ Edit
                    </button>
                    <button onclick="deleteTask(${task.id})" style="background: #dc3545; color: white; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

// Toggle task completion
function toggleComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
    }
}

// Edit task
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const newTitle = prompt('Edit task title:', task.title);
    if (newTitle && newTitle.trim()) {
        task.title = newTitle.trim();
    }
    
    const newPriority = prompt('Set priority (low/medium/high):', task.priority);
    if (newPriority && ['low', 'medium', 'high'].includes(newPriority.toLowerCase())) {
        task.priority = newPriority.toLowerCase();
    }
    
    const newDueDate = prompt('Set due date (YYYY-MM-DD):', task.dueDate);
    if (newDueDate && newDueDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
        task.dueDate = newDueDate;
    } else if (newDueDate === '') {
        task.dueDate = '';
    }
    
    saveTasks();
}

// Delete task
function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
    }
}

// Filter tasks
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderTasks();
    });
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', function() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
});

// Initial render
updateStats();
renderTasks();