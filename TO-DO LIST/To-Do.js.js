const input = document.getElementById("taskInput");
const list = document.getElementById("list");
const totalEl = document.getElementById("total");
const doneEl = document.getElementById("done");
const leftEl = document.getElementById("left");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let dark = localStorage.getItem("dark") === "true";

if (dark) document.body.classList.add("dark");

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function toggleDark() {
  dark = !dark;
  document.body.classList.toggle("dark");
  localStorage.setItem("dark", dark);
}

function updateStats() {
  totalEl.textContent = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  doneEl.textContent = done;
  leftEl.textContent = tasks.length - done;
}

function render() {
  list.innerHTML = "";
  tasks.forEach((task, i) => {
    const li = document.createElement("li");
    li.draggable = true;

    li.ondragstart = e => e.dataTransfer.setData("index", i);
    li.ondragover = e => e.preventDefault();
    li.ondrop = e => {
      const from = e.dataTransfer.getData("index");
      const temp = tasks[from];
      tasks.splice(from, 1);
      tasks.splice(i, 0, temp);
      save(); render();
    };

    const left = document.createElement("div");
    left.className = "task-left";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.completed;
    check.onchange = () => {
      task.completed = !task.completed;
      save(); render();
    };

    const text = document.createElement("span");
    text.className = "task-text";
    if (task.completed) text.classList.add("completed");
    text.textContent = task.text;

    left.append(check, text);

    const actions = document.createElement("div");
    actions.className = "actions";

    const edit = document.createElement("button");
    edit.className = "edit";
    edit.textContent = "Edit";
    edit.onclick = () => {
      const t = prompt("Edit task", task.text);
      if (t) { task.text = t; save(); render(); }
    };

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "Delete";
    del.onclick = () => {
      tasks.splice(i, 1);
      save(); render();
    };

    actions.append(edit, del);
    li.append(left, actions);
    list.appendChild(li);
  });
  updateStats();
}

function addTask() {
  if (!input.value.trim()) return;
  tasks.push({ text: input.value.trim(), completed: false });
  input.value = "";
  save(); render();
}

render();