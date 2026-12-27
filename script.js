// Task data
let tasks = [
    {
        id: 1,
        title: "Complete HTML Assignment",
        priority: "high",
        status: "todo",
        dueDate: "2026-12-29"
    },
    {
        id: 2,
        title: "Design Website Layout",
        priority: "medium",
        status: "todo",
        dueDate: "2026-12-30"
    },
    {
        id: 3,
        title: "Learn CSS Grid",
        priority: "low",
        status: "todo",
        dueDate: "2026-12-31"
    },
    {
        id: 4,
        title: "Develop Navigation Bar",
        priority: "high",
        status: "doing",
        dueDate: "2026-12-28"
    },
    {
        id: 5,
        title: "Create Login Page",
        priority: "medium",
        status: "doing",
        dueDate: "2026-12-30"
    },
    {
        id: 6,
        title: "Project Planning",
        priority: "low",
        status: "done",
        dueDate: "2026-12-27"
    }
];

const statuses = ["todo", "doing", "done"];

// HTML elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const priorityInput = document.getElementById("priority-input");
const board = document.querySelector(".board");

// Render the Kanban board
function render() {

    const columns = document.querySelectorAll(".column");

    columns.forEach(column => {
        const status = column.dataset.status;
        const taskList = column.querySelector(".task-list");
        const count = column.querySelector(".task-count");

        taskList.replaceChildren();

        const filteredTasks = tasks.filter(
            task => task.status === status
        );

        count.textContent = filteredTasks.length;

        filteredTasks.forEach(task => {

            const card = document.createElement("div");
            card.className = "task-card";
            card.dataset.id = task.id;

            const title = document.createElement("h3");
            title.className = "task-title";
            title.textContent = task.title;
            title.title = "Double-click to edit";

            const priority = document.createElement("span");
            priority.className =
                `priority priority-${task.priority}`;
            priority.textContent =
                task.priority.toUpperCase() + " PRIORITY";

            const date = document.createElement("p");
            date.className = "task-date";
            date.textContent = "Due: " + task.dueDate;

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const currentIndex = statuses.indexOf(status);

            if (currentIndex > 0) {
                const leftButton = document.createElement("button");
                leftButton.textContent = "← Move Left";
                leftButton.dataset.action = "left";
                actions.appendChild(leftButton);
            }

            if (currentIndex < statuses.length - 1) {
                const rightButton = document.createElement("button");
                rightButton.textContent = "Move Right →";
                rightButton.dataset.action = "right";
                actions.appendChild(rightButton);
            }

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.dataset.action = "delete";

            actions.appendChild(deleteButton);

            card.append(title, priority, date, actions);
            taskList.appendChild(card);
        });
    });
}

// Add a new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task title!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: priorityInput.value,
        status: "todo",
        dueDate: new Date().toISOString().split("T")[0]
    };

    tasks.push(newTask);

    taskForm.reset();
    render();
});

// Move and delete tasks using event delegation
board.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const card = button.closest(".task-card");

    if (!card) return;

    const taskId = Number(card.dataset.id);

    const task = tasks.find(item => item.id === taskId);

    if (!task) return;

    const action = button.dataset.action;

    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(item => item.id !== taskId);
    }

    if (action === "left" || action === "right") {

        const currentIndex = statuses.indexOf(task.status);

        const newIndex = action === "left"
            ? currentIndex - 1
            : currentIndex + 1;

        if (newIndex >= 0 && newIndex < statuses.length) {
            task.status = statuses[newIndex];
        }
    }

    render();
});

// Double-click a task title to edit
board.addEventListener("dblclick", function(event) {

    const titleElement = event.target.closest(".task-title");

    if (!titleElement) return;

    const card = titleElement.closest(".task-card");
    const taskId = Number(card.dataset.id);

    const task = tasks.find(item => item.id === taskId);

    if (!task) return;

    const newTitle = prompt("Edit task title:", task.title);

    if (newTitle === null) return;

    if (newTitle.trim() === "") {
        alert("Task title cannot be empty!");
        return;
    }

    task.title = newTitle.trim();

    render();
});

// Initial board display
render();