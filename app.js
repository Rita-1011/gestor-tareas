// Configuración de Supabase
const SUPABASE_URL = 'https://qucjqjmgwnedlhjaptoq.supabase.co';
const SUPABASE_ANON_KEY = 
'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF1Y2pxam1nd25lZGxoamFwdG9xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5NDcyNjksImV4cCI6MjA4OTUyMzI2OX0.ESJasrlPspc3cgend0X8kmwfMmgA3hz0qaSpNgIv6AQ';

// Crear cliente de Supabase
const supabaseconnection = window.supabase.createClient
(SUPABASE_URL, 
    SUPABASE_ANON_KEY,
  );

console.log('Supabase conectado:', supabaseconnection);

// Ya no necesitamos un array local, todo viene de Supabase
let tasks = [];

// ========== FUNCIONES DE BASE DE DATOS ==========
async function cargarTareas() {
try {
const { data, error } = await supabase
.from('tasks')
.select('*')
.order('created_at', { ascending: false });

if (error) throw error;

tasks = data;
renderTasks();

} catch (error) {
console.error('Error al cargar tareas:', error.message);
mostrarError('No se pudieron cargar las tareas');
  }
}

async function addTask(text) {
try {
const { data, error } = await supabase
.from('tasks')
.insert([{ text, completed: false }])
.select();
if (error) throw error;
// Añadir a array local
tasks.unshift(data[0]);
renderTasks();
} catch (error) {
console.error('Error al añadir tarea:', error.message);
mostrarError('No se pudo añadir la tarea');
}
}
async function toggleTask(id) {
try {
// Encontrar tarea actual
const tarea = tasks.find(t => t.id === id);
if (!tarea) return;

const { data, error } = await supabase
 .from('tasks')
 .update({ completed: !tarea.completed })
 .eq('id', id)
 .select();
if (error) throw error;

// Actualizar array local
const index = tasks.findIndex(t => t.id === id);
tasks[index] = data[0];
renderTasks();

} catch (error) {
console.error('Error al actualizar tarea:', error.message);
mostrarError('No se pudo actualizar la tarea');
  } 
}

async function deleteTask(id) {
try {
const { error } = await supabase
.from('tasks')
.delete()
.eq('id', id);
if (error) throw error;

// Eliminar de array local
tasks = tasks.filter(t => t.id !== id);
renderTasks();
} catch (error) {
console.error('Error al eliminar tarea:', error.message);
mostrarError('No se pudo eliminar la tarea');
  }
}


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
