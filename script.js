// TaskFlow - Week 2 + Week 3

const STORAGE_KEY = "taskflow_tasks_v1";

const statuses = ["todo", "doing", "done"];

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");
const searchInput = document.getElementById("searchInput");
const importBtn = document.getElementById("importBtn");
const message = document.getElementById("message");
const saveStatus = document.getElementById("saveStatus");

// Load tasks from localStorage
function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved === null) {
            return [
                {
                    id: Date.now() + 1,
                    title: "Plan the project layout",
                    priority: "high",
                    status: "todo"
                },
                {
                    id: Date.now() + 2,
                    title: "Build the task card design",
                    priority: "medium",
                    status: "doing"
                },
                {
                    id: Date.now() + 3,
                    title: "Create project repository",
                    priority: "low",
                    status: "done"
                }
            ];
        }

        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {
        console.error(error);
        return [];
    }
}

let tasks = loadTasks();

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        saveStatus.textContent = "All changes saved";

    } catch (error) {
        saveStatus.textContent = "Could not save";
        showMessage("Unable to save tasks.", true);
    }
}

// Display messages
function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);

    if (text) {
        clearTimeout(showMessage.timer);

        showMessage.timer = setTimeout(() => {
            message.textContent = "";
            message.classList.remove("error");
        }, 3500);
    }
}

// Render tasks on the board
function render() {
    const query = searchInput.value.trim().toLowerCase();

    statuses.forEach(status => {

        const list = document.getElementById(`list-${status}`);
        const empty = document.getElementById(`empty-${status}`);

        list.innerHTML = "";

        const columnTasks = tasks.filter(
            task => task.status === status
        );

        const visibleTasks = columnTasks.filter(task =>
            task.title.toLowerCase().includes(query)
        );

        visibleTasks.forEach(task => {

            const card = document.createElement("article");

            card.className = "task-card";

            card.innerHTML = `
                <h4 class="task-title"></h4>

                <div class="task-meta">

                    <span class="priority ${escapeClass(task.priority)}">
                        ${escapeText(task.priority)} priority
                    </span>

                    <div class="task-actions">

                        <button
                            class="icon-btn"
                            data-action="left"
                            data-id="${task.id}">
                            ←
                        </button>

                        <button
                            class="icon-btn"
                            data-action="right"
                            data-id="${task.id}">
                            →
                        </button>

                        <button
                            class="icon-btn delete"
                            data-action="delete"
                            data-id="${task.id}">
                            ×
                        </button>

                    </div>
                </div>
            `;

            card.querySelector(".task-title").textContent =
                task.title;

            list.appendChild(card);
        });

        document.getElementById(`count-${status}`)
            .textContent = columnTasks.length;

        empty.style.display =
            visibleTasks.length ? "none" : "block";

        if (!visibleTasks.length && query) {
            empty.textContent = "No matching tasks in this column.";
        }
    });

    document.getElementById("totalCount").textContent =
        tasks.length;
}

// Escape text safely
function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function escapeClass(value) {
    return ["low", "medium", "high"].includes(value)
        ? value
        : "medium";
}

// WEEK 2: Add new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (title === "") {
        showMessage("Please enter a task title.", true);
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: taskPriority.value,
        status: "todo"
    };

    tasks.push(newTask);

    taskForm.reset();

    saveTasks();
    render();

    showMessage("Task added successfully!");
});

// WEEK 2: Move and delete tasks
board.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const taskIndex = tasks.findIndex(
        task => Number(task.id) === taskId
    );

    if (taskIndex === -1) return;

    // Delete task
    if (action === "delete") {

        const task = tasks[taskIndex];

        if (confirm(`Delete "${task.title}"?`)) {

            tasks.splice(taskIndex, 1);

            saveTasks();
            render();

            showMessage("Task deleted!");
        }

        return;
    }

    // Move task
    const currentIndex = statuses.indexOf(
        tasks[taskIndex].status
    );

    const nextIndex =
        action === "left"
            ? currentIndex - 1
            : currentIndex + 1;

    if (nextIndex < 0 || nextIndex >= statuses.length) {
        showMessage("Cannot move further!", true);
        return;
    }

    tasks[taskIndex].status = statuses[nextIndex];

    saveTasks();
    render();

    showMessage("Task moved successfully!");
});

// WEEK 3: Search tasks
searchInput.addEventListener("input", function() {
    render();
});

// WEEK 3: Import sample tasks from API
importBtn.addEventListener("click", async function() {

    importBtn.disabled = true;
    importBtn.textContent = "Importing...";

    showMessage("Importing sample tasks...");

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const apiTasks = await response.json();

        const importedTasks = apiTasks.map(item => ({
            id: Date.now() +
                Math.floor(Math.random() * 1000000) +
                item.id,

            title: item.title,

            priority: "medium",

            status: item.completed ? "done" : "todo"
        }));

        tasks.push(...importedTasks);

        saveTasks();
        render();

        showMessage("5 sample tasks imported successfully!");

    } catch (error) {

        console.error(error);

        showMessage(
            "Import failed. Check your internet connection.",
            true
        );

    } finally {

        importBtn.disabled = false;
        importBtn.textContent = "↓ Import sample tasks";
    }
});

// First display
render();