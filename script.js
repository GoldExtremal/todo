// DOM
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('addTaskBtn');
const doneCounter = document.getElementById('done-counter');

const statusList = document.getElementById('status-list');
const selectBtn = document.getElementById('select-btn');
const selectBtnValue = document.getElementById('select-btn-value');
const selectBtnArrow = document.getElementById('arrow');

const taskList = document.getElementById('taskList');


// Constants
const FILTERS = {
    ALL: 'all',
    ACTIVE: 'active',
    COMPLETED: 'completed',
};

const DELETE_ANIMATION_DURATION = 200;

const mockData = [
    {
        name: 'Make a simple todo list for educational practice purposes. Make a simple todo list for educational practice purposes.',
        checked: false,
        id: crypto.randomUUID(),
    },
    {
        name: 'Make a simple todo list for educational practice purposes. Make a simple todo list for educational practice purposes.',
        checked: false,
        id: crypto.randomUUID(),
    },
    {
        name: 'Make a simple todo list for educational practice purposes. Make a simple todo list for educational practice purposes.',
        checked: true,
        id: crypto.randomUUID(),
    },
    {
        name: 'Make a simple todo list for educational practice purposes. Make a simple todo list for educational practice purposes.',
        checked: true,
        id: crypto.randomUUID(),
    },

];


// State
const tasks = loadTasks();
let currentFilter = loadFilter();


// Storage
function isValidTask(task) {
    return (
        task !== null &&
        typeof task === 'object' &&
        typeof task.id === 'string' &&
        typeof task.name === 'string' &&
        typeof task.checked === 'boolean'
    );
}

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');

    if (savedTasks === null) {
        return mockData;
    }

    try {
        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(isValidTask);
    } catch (error) {
        console.error('Failed to load tasks:', error);
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (error) {
        console.error('Failed to save tasks:', error);
    }
}

function loadFilter() {
    const savedFilter = localStorage.getItem('filterStatus');
    const allowedFilters = Object.values(FILTERS);

    if (allowedFilters.includes(savedFilter)) {
        return savedFilter;
    }

    return FILTERS.ALL;
}

function saveFilter() {
    localStorage.setItem('filterStatus', currentFilter);
}


// Data selectors
function getFilteredTasks(tasks, filter) {
    if (filter === FILTERS.ACTIVE) {
        return tasks.filter(task => !task.checked);
    }

    if (filter === FILTERS.COMPLETED) {
        return tasks.filter(task => task.checked);
    }

    return tasks;
}


// Renderind
function createEmptyTaskList(title, description) {
    const emptyTaskList = document.createElement('div');
    emptyTaskList.className = 'empty';

    const emptyTaskListImg = document.createElement('img');
    emptyTaskListImg.src = 'img/Clipboard.png';
    emptyTaskListImg.alt = 'Clipboard';

    const emptyTaskListTitle = document.createElement('h2');
    emptyTaskListTitle.className = 'empty-title';
    emptyTaskListTitle.textContent = title;

    const emptyTaskListDescription = document.createElement('p');
    emptyTaskListDescription.className = 'empty-description';
    emptyTaskListDescription.textContent = description;

    emptyTaskList.append(emptyTaskListImg, emptyTaskListTitle, emptyTaskListDescription)

    return emptyTaskList;
}

function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.dataset.id = task.id;
    taskElement.className = 'task';
    taskElement.innerHTML = `
        <input type="checkbox" class="checkbox">
        <label class="task-name"></label>
        <button type="button" class="delete-btn">
            <img src="img/trash.svg" alt="delete button">
        </button>
    `
    const label = taskElement.children[1];
    label.textContent = task.name;

    if (task.checked) {
        const checkbox = taskElement.firstElementChild;
        checkbox.checked = true;
        checkbox.style.border = 'none';

        label.classList.remove('task-name');
        label.classList.add('done-label');
    }

    return taskElement;
}

function updateFilterButton() {
    const value = currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1);
    selectBtnValue.textContent = value;
}

function render() {
    taskList.innerHTML = '';

    const doneTasks = tasks.filter(task => task.checked);
    doneCounter.textContent = `${doneTasks.length} out of ${tasks.length}`;

    const visibleTasks = getFilteredTasks(tasks, currentFilter);

    if (tasks.length === 0) {
        doneCounter.textContent = '0';

        const title = "You have no tasks registered yet";
        const description = "Create tasks and organize your To-Dos";
        taskList.append(createEmptyTaskList(title, description));

        taskList.classList.add('border-top');
        return;
    }

    if (visibleTasks.length === 0) {
        if (currentFilter === FILTERS.COMPLETED) {
            const title = "You don't have any completed tasks yet";
            const description = "Complete the tasks and they will appear here";
            taskList.append(createEmptyTaskList(title, description));
        } else {
            const title = "You don't have any active tasks yet";
            const description = "Create tasks and they will appear here";
            taskList.append(createEmptyTaskList(title, description));
        }

        taskList.classList.add('border-top');
        return;
    }

    taskList.classList.remove('border-top');

    visibleTasks.forEach(task => {
        taskList.append(createTaskElement(task));
    });
}


// State actions
function addTask() {
    if (todoInput.value.trim() === '') return

    tasks.push({
        name: todoInput.value.trim(),
        checked: false,
        id: crypto.randomUUID(),
    });

    saveTasks();
    todoInput.value = '';
    render();
}

function completeTask(checkbox) {
    const taskElement = checkbox.closest('.task');
    const task = tasks.find(
        item => item.id === taskElement.dataset.id
    );

    if (!task) return;

    task.checked = !task.checked;
    saveTasks();
    render();
}

function deleteTask(deleteButton) {
    const taskElement = deleteButton.closest('.task');
    const taskId = taskElement.dataset.id;

    if (taskElement.classList.contains('removing')) return;

    const taskIndex = tasks.findIndex(task => task.id === taskId);

    if (taskIndex === -1) return;

    tasks.splice(taskIndex, 1);
    saveTasks();

    taskElement.classList.add('removing');

    setTimeout(() => {
        render();
    }, DELETE_ANIMATION_DURATION);
}

function selectFilter(filter) {
    currentFilter = filter;
    saveFilter();
    updateFilterButton();
    render();
}


// UI helpers
function toggleStatusList() {
    selectBtnArrow.classList.toggle('rotate');
    statusList.classList.toggle('dn');
    statusList.classList.toggle('active');
}

function closeStatusList() {
    selectBtnArrow.classList.remove('rotate');
    statusList.classList.add('dn');
    statusList.classList.remove('active');
}


// Event handlers
function handleInputKeydown(event) {
    if (event.key !== 'Enter') return
    addTask();
}

function handleDocumentClick(event) {
    const isSelectBtn = selectBtn === event.target.closest('#select-btn');

    if (isSelectBtn) return;
    if (!statusList.classList.contains('active')) return;

    const statusElement = event.target.closest('.status');

    if (!statusElement) {
        closeStatusList();
        return;
    }

    selectFilter(statusElement.dataset.filter);
    closeStatusList();
}

function handleTaskListClick(event) {
    const checkbox = event.target.closest('.checkbox');

    if (checkbox) {
        completeTask(checkbox);
        return;
    }

    const deleteButton = event.target.closest('.delete-btn');

    if (deleteButton) {
        deleteTask(deleteButton);
    }
}


// Setup
function setupEventListeners() {
    addBtn.addEventListener('click', addTask);
    todoInput.addEventListener('keydown', handleInputKeydown);
    selectBtn.addEventListener('click', toggleStatusList);
    taskList.addEventListener('click', handleTaskListClick);
    document.addEventListener('click', handleDocumentClick);
}


// Entry point
function init() {
    saveTasks();
    updateFilterButton();
    setupEventListeners();
    render();
}

init();