const taskForm = document.getElementById("taskForm");
const taskId = document.getElementById("taskId");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const dueDateInput = document.getElementById("dueDate");
const priorityInput = document.getElementById("priority");
const errorText = document.getElementById("error");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("search");
const filterPriority = document.getElementById("filterPriority");

function loadTasks() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

let tasks = loadTasks();

function addTask(event) {
  event.preventDefault(); 

  const title = titleInput.value.trim();
  const dueDate = dueDateInput.value;

  if (title === "" || dueDate === "") {
    errorText.textContent = "Please enter a title and a due date.";
    return;
  }

  const task = {
    id: taskId.value ? Number(taskId.value) : Date.now(),
    title: title,
    description: descriptionInput.value.trim(),
    dueDate: dueDate,
    priority: priorityInput.value
  };

  if (taskId.value) {
    tasks = tasks.map(t => (t.id === task.id ? task : t)); 
  } else {
    tasks.push(task);
  }

  saveTasks();
  resetForm();
  displayTasks();
}

function displayTasks() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selected = filterPriority.value;

  const visibleTasks = tasks.filter(task => {
    const matchesPriority = selected === "all" || task.priority === selected;
    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      task.description.toLowerCase().includes(searchText);
    return matchesPriority && matchesSearch;
  });

  taskList.innerHTML = "";

  if (visibleTasks.length === 0) {
    taskList.appendChild(createElement("li", "No tasks found.", "empty"));
    return;
  }

  visibleTasks.forEach(task => {
    const li = createElement("li", "", "task " + task.priority);

    const head = createElement("div", "", "task-head");
    head.append(
      createElement("h3", task.title),
      createElement("span", task.priority, "badge")
    );

    const editBtn = createElement("button", "Edit", "btn secondary");
    editBtn.addEventListener("click", () => editTask(task.id));

    const deleteBtn = createElement("button", "Delete", "btn danger");
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    const actions = createElement("div", "", "actions");
    actions.append(editBtn, deleteBtn);

    li.append(
      head,
      createElement("p", task.description),
      createElement("small", "Due: " + task.dueDate),
      actions
    );
    taskList.appendChild(li);
  });
}

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);

  taskId.value = task.id;
  titleInput.value = task.title;
  descriptionInput.value = task.description;
  dueDateInput.value = task.dueDate;
  priorityInput.value = task.priority;

  formTitle.textContent = "Edit Task";
  submitBtn.textContent = "Update Task";
  cancelBtn.hidden = false;
  titleInput.focus();
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;

  tasks = tasks.filter(t => t.id !== id);
  saveTasks();

  if (Number(taskId.value) === id) resetForm(); 
  displayTasks();
}

function resetForm() {
  taskForm.reset();
  taskId.value = "";
  errorText.textContent = "";
  formTitle.textContent = "Add New Task";
  submitBtn.textContent = "Add Task";
  cancelBtn.hidden = true;
}

taskForm.addEventListener("submit", addTask);
cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", displayTasks);
filterPriority.addEventListener("change", displayTasks);

displayTasks();