let tasks = [];
function addTask(text) {
const newTask = {
id: Date.now(),
text: text,
completed: false
};
tasks.push(newTask);
}
function getTasks() {
return tasks;
}
function deleteTask(id) {
tasks = tasks.filter(task => task.id !== id);
}
function toggleTask(id) {
tasks = tasks.map(task =>
task.id === id
? { ...task, completed: !task.completed }
: task
);
}
// ========== INTERFAZ ==========
// 1. Seleccionar elementos del DOM
const taskInput = document.getElementById('taskInput');
const addButton = document.getElementById('addButton');
const taskList = document.getElementById('taskList');
// 2. Función para pintar las tareas en pantalla
function renderTasks() {
// Limpiar la lista
taskList.innerHTML = '';
// Obtener todas las tareas
const allTasks = getTasks();
// Crear un <li> por cada tarea
allTasks.forEach(task => {
// Crear elementos
const li = document.createElement('li');
const span = document.createElement('span');
const deleteBtn = document.createElement('button');
// Configurar el span (texto de la tarea)
span.textContent = task.text;
// Si está completada, añadir clase
if (task.completed) {
li.classList.add('completed');
}
// Click en el texto → marcar/desmarcar
span.addEventListener('click', () => {
toggleTask(task.id);
renderTasks();
});
// Configurar botón de eliminar
deleteBtn.textContent = '🗑️';
deleteBtn.className = 'delete-btn';
deleteBtn.addEventListener('click', () => {
deleteTask(task.id);
renderTasks();
});
// Ensamblar todo
li.appendChild(span);
li.appendChild(deleteBtn);
taskList.appendChild(li);
});
}
// 3. Evento del botón "Añadir"
addButton.addEventListener('click', () => {
const text = taskInput.value.trim();
// Validar que no esté vacío
if (text === '') {
alert('Escribe una tarea primero');
return;
}
// Añadir tarea
addTask(text);
// Actualizar la vista
renderTasks();
// Limpiar input
taskInput.value = '';
taskInput.focus();
});
// 4. Permitir añadir con Enter
taskInput.addEventListener('keypress', (e) => {
if (e.key === 'Enter') {
addButton.click();
}
});
// 5. Renderizar al cargar la página
renderTasks();
