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
const { data, error } = await supabaseconnection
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


async function toggleTask(id) {
try {
// Encontrar tarea actual
const tarea = tasks.find(t => t.id === id);
if (!tarea) return;

const { data, error } = await supabaseconnection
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
const { error } = await supabaseconnection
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

// ========== INTERFAZ ==========
// 1. Seleccionar elementos del DOM
const taskInput = document.getElementById('taskInput');
const addButton = document.getElementById('addButton');
const taskList = document.getElementById('taskList');
const filterCompleted = document.getElementById('filterCompleted');
const searchInput = document.getElementById('searchInput');
const priorityInput = document.getElementById('priorityInput');
const clearCompleted = document.getElementById('clearCompleted');

console.log("ELEMENTOS:", taskInput, addButton, taskList, filterCompleted,
  searchInput, priorityInput);

// 2. Función para pintar las tareas en pantalla
function renderTasks(lista = tasks) {
  taskList.innerHTML = '';
const ordenPrioridad = {
  alta: 1,
  media: 2,
  baja: 3
};

lista = [...lista].sort((a, b) => {
  const pa = ordenPrioridad[a.priority] || 4;
  const pb = ordenPrioridad[b.priority] || 4;
  return pa - pb;
});  

  lista.forEach(task => {
    const li = document.createElement('li');

    // CONTENEDOR IZQUIERDA
    const content = document.createElement('div');
    content.className = 'task-content';

    const span = document.createElement('span');
    span.textContent = task.text;

    // PRIORIDAD
    const nivel = task.priority || 'baja';

    const priority = document.createElement('span');
    priority.className = `priority ${nivel}`;
    priority.textContent = nivel.charAt(0).toUpperCase() + nivel.slice(1);
    priority.addEventListener('click', async () => {
  const nueva = prompt('Nueva prioridad: baja, media o alta');

if (!nueva) return;

const valor = nueva.toLowerCase().trim();

if (!['baja', 'media', 'alta'].includes(valor)) {
  alert('Solo puedes poner: baja, media o alta');
  return;
}
  const { data, error } = await supabaseconnection
    .from('tasks')
   .update({ priority: valor })
    .eq('id', task.id)
    .select();

  if (error) {
    console.error(error.message);
    return;
  }

  const index = tasks.findIndex(t => t.id === task.id);
  tasks[index] = data[0];

  renderTasks();
});

    // COMPLETAR
    span.addEventListener('click', () => {
      toggleTask(task.id);
    });

    // BORRAR
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '🗑️';
    deleteBtn.className = 'delete-btn';

    deleteBtn.addEventListener('click', () => {
      deleteTask(task.id);
    });

    // COMPLETADO
    if (task.completed) {
      li.classList.add('completed');
    }

    // MONTAR
    // CONTENEDOR DERECHA
const actions = document.createElement('div');
actions.className = 'task-actions';

actions.appendChild(priority);
actions.appendChild(deleteBtn);

// IZQUIERDA
content.appendChild(span);

// MONTAR
li.appendChild(content);
li.appendChild(actions);
taskList.appendChild(li);

  });
}

// 3. Evento del botón "Añadir"
addButton.addEventListener('click', async () => {
  const text = taskInput.value.trim();

  if (text === '') {
    alert('Escribe una tarea primero');
    return;
  }

  await addTask(text);

  taskInput.value = '';
  taskInput.focus();
});
searchInput.addEventListener('input', () => {
  const texto = searchInput.value.toLowerCase();

  const filtradas = tasks.filter(task =>
    task.text.toLowerCase().includes(texto)
  );

  renderTasks(filtradas);
});

filterCompleted.addEventListener('click', () => {
  const filtradas = tasks.filter(task => task.completed);
 renderTasks(filtradas);
});

clearCompleted.addEventListener('click', async () => {

  if (!confirm('¿Seguro que quieres borrar las completadas?')) return;

  try {
    const { error } = await supabaseconnection
      .from('tasks')
      .delete()
      .eq('completed', true);

    if (error) throw error;

    tasks = tasks.filter(task => !task.completed);
    renderTasks();

  } catch (error) {
    console.error(error.message);
    mostrarError('No se pudieron borrar las tareas');
  }
});

// 4. Permitir añadir con Enter
taskInput.addEventListener('keypress', (e) => {
if (e.key === 'Enter') {
addButton.click();
}
});

// ========== HELPERS ==========
function mostrarError(mensaje) {

// Crear notificación temporal
const div = document.createElement('div');
div.className = 'error-notification';
div.textContent = mensaje;
document.body.appendChild(div);
setTimeout(() => div.remove(), 3000);
}
// ========== INICIALIZACIÓN ==========
//Cargar tareas al iniciar

cargarTareas();

function mostrarCarga(activo) {
addButton.disabled = activo;
addButton.textContent = activo ? 'Añadiendo...' : 'Añadir';
}
async function addTask(text) {
mostrarCarga(true);
try {
const { data, error } = await supabaseconnection
.from('tasks')
.insert([{ text, completed: false, priority: priorityInput.value }])
.select();
if (error) throw error;
tasks.unshift(data[0]);
renderTasks();
} catch (error) {
console.error('Error al añadir tarea:', error.message);
mostrarError('No se pudo añadir la tarea');
} finally {
mostrarCarga(false);
}
}
