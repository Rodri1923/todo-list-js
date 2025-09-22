// Clave para localStorage
const TASKS_KEY = 'todoListTasks_v1';

// Estado
let tasks = [];       //Arreglo que guarda las tareas
let filter = 'all';   //Es una variable global que podra tomar los valores: 'all', 'active', 'completed'

// Elementos del DOM
const form = document.getElementById('task-form');    // Formulario donde se añade una nueva tarea
const input = document.getElementById('task-input');  // Input de la tarea
const list = document.getElementById('task-list');    // Lista de tareas
const filterButtons = document.querySelectorAll('.filter-btn'); // Botones para filtrar tareas (All, Active, Completed)
const countEl = document.getElementById('task-count');    // Elemento que muestra el contador de tareas pendientes/total
const clearCompletedBtn = document.getElementById('clear-completed'); // Boton para borrar todas las tareas completadas

// Guardar tareas en localStorage
function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));   //Tomo el arreglo tasks y lo convierto en un string JSON para guardarlo en localStorage
}

// Cargar tareas de localStorage
function loadTasks() {
  const raw = localStorage.getItem(TASKS_KEY); //Cargo las tareas guardadas en el navegador. Si no hay ninguna, empieza con un arreglo vacio
  tasks = raw ? JSON.parse(raw) : [];
}

// Actualizar contador
function updateCount() {
  const remaining = tasks.filter(t => !t.completed).length; //Creo un nuevo arreglo con las tareas de tasks que no estan completadas y cuento cuantas hay
  const total = tasks.length; //Cuento todas las tareas en tasks
  countEl.textContent = `${remaining} pendientes — ${total} en total`; //Actualizo el texto del elemento contador
}

// Renderizar la lista según el filtro
function render() {
  list.innerHTML = '';  //Limpio la lista(el contenedor list <ul id="task-list">) en html antes de volver a renderizarla

  const filtered = tasks.filter(t => { //dependiendo de que valor tenga filter(variable global, que pudo acceder siempre que la llame) voy a crear un nuevo arreglo
    return filter === 'all'             //si filter es 'all' devuelvo todas las tareas
      || (filter === 'active' && !t.completed)  //si filter es 'active' devuelvo solo las tareas que no estan completadas
      || (filter === 'completed' && t.completed); //si filter es 'completed' devuelvo solo las tareas que estan completadas
  });

  filtered.forEach(task => { //forEach es un for que recorre todo el arreglo filtered y task la tarea actual en cada iteracion
    const li = document.createElement('li'); //Creo un elemento li para cada tarea
    li.className = 'task-item';             //Le asigno la clase task-item
    li.dataset.id = task.id;                //Le doy un id a la tarea

    const checkbox = document.createElement('input'); //Creo un checkbox para marcar la tarea como completada o no
    checkbox.type = 'checkbox';               //Le asigno el tipo checkbox
    checkbox.className = 'task-checkbox';      //Le asigno la clase task-checkbox
    checkbox.checked = task.completed;        //Si la tarea esta completada, el checkbox va a estar marcado

    const text = document.createElement('span');  //Creo un span para el texto de la tarea
    text.className = 'task-text';                 //Le asigno la clase task-text
    text.textContent = task.text;                 //Le asigno el texto de la tarea
    if (task.completed) text.classList.add('completed');  //Si la tarea esta completada le agrego la clase completed para que se vea tachada

    const btnEdit = document.createElement('button'); //Creo un boton para editar la tarea
    btnEdit.className = 'edit-btn';                   //Le asigno la clase edit-btn
    btnEdit.textContent = 'Editar';                   //Le asigno el texto Editar

    const btnDelete = document.createElement('button');   //Creo un boton para eliminar la tarea
    btnDelete.className = 'delete-btn';                   //Le asigno la clase delete-btn
    btnDelete.textContent = 'Eliminar';                   //Le asigno el texto Eliminar

    li.appendChild(checkbox);   //Le agrego un checkbox a la tarea
    li.appendChild(text);       //Le agrego el texto de la tarea
    li.appendChild(btnEdit);    //Le agrego el boton editar a la tarea
    li.appendChild(btnDelete);   //Le agrego el boton eliminar a la tarea

    list.appendChild(li); //Finalmente agrego la tarea (li) a la lista (ul)
  });

  updateCount();  //Actualizo el contador de tareas
}

// Agregar tarea
function addTask(text) {
  const task = { id: Date.now().toString(), text, completed: false }; //Creo un objeto tarea con un id unico, el texto de la tarea y completed en false
  tasks.unshift(task);  //Agrego la nueva tarea al inicio del arreglo tasks
  saveTasks();          //Guardo las tareas en localStorage
  render();             //Renderizo la lista nuevamente
}

// Eliminar tarea
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);   //Creo un nuevo arreglo con todas las tareas menos la que tiene el id que quiero eliminar
  saveTasks();      //Guardo las tareas en localStorage
  render();         //Renderizo la lista nuevamente
}

// Marcar completada/pendiente
function toggleComplete(id, completed) {
  const t = tasks.find(t => t.id === id);   //Busco la tarea que tiene el id que quiero marcar como completada o pendiente
  if (!t) return;                         //Si no la encuentro, salgo de la funcion
  t.completed = completed;                //Si la encuentro, cambio su estado a completada o pendiente
  saveTasks();
  render();
}

// Iniciar edición
function startEdit(li, id) {  //Le paso el elemento li y el id de la tarea como parametro
  const task = tasks.find(t => t.id === id);    //Busco la tarea que tiene el id que quiero editar
  if (!task) return;                            //Si no la encuentro, salgo de la funcion

  const span = li.querySelector('.task-text');    //Busco el span que tiene el texto de la tarea dentro del li
  if (!span) return;                              //Si no lo encuentro, salgo de la funcion

  const editInput = document.createElement('input');    //Creo un input para editar el texto de la tarea
  editInput.type = 'text';                              //Le asigno el tipo text
  editInput.value = task.text;                          //Le asigno el valor del texto de la tarea
  editInput.className = 'edit-input';                   //Le asigno la clase edit-input

  li.replaceChild(editInput, span);                   //Reemplazo el span con el input de editar dentro del li

  const editBtn = li.querySelector('.edit-btn');        //Busco el boton editar dentro del li
  const delBtn = li.querySelector('.delete-btn');       //Busco el boton eliminar dentro del li

  if (editBtn) {                            //Si el boton editar existe
    editBtn.textContent = 'Guardar';        //Cambio su texto a Guardar
    editBtn.classList.add('save-btn');      //Le agrego la clase save-btn
    editBtn.classList.remove('edit-btn');   //Le quito la clase edit-btn
  }

  if (delBtn) {                             //Si el boton eliminar existe
    delBtn.textContent = 'Cancelar';        //Cambio su texto a Cancelar
    delBtn.classList.add('cancel-btn');     //Le agrego la clase cancel-btn
    delBtn.classList.remove('delete-btn');  //Le quito la clase delete-btn
  }

  editInput.focus();               //Pongo el cursor activo(parpadeando) dentro del input recien creado, listo para escribir

  // Presionar Enter o Escape
  editInput.addEventListener('keydown', function onKey(e) {   //Agrego un evento keydown al input de editar(veo si se presiona una tecla)
    if (e.key === 'Enter') {    //Si la tecla presionada es Enter
      e.preventDefault();       //Evito que se envie el formulario
      finishEdit(li, id, editInput.value.trim());   //Llamo a la funcion finishEdit para guardar los cambios
    } else if (e.key === 'Escape') {    //Si la tecla presionada es Escape
      render();                         //Vuelvo a renderizar la lista para cancelar la edicion
    }
  });
}

// Finalizar edición
function finishEdit(li, id, newText) {    //Le paso el elemento li, el id de la tarea y el nuevo texto como parametro
  const t = tasks.find(t => t.id === id);  //Busco la tarea que tiene el id que quiero editar
  if (!t) return;                    //Si no la encuentro, salgo de la funcion

  if (newText === '') {   //Si el nuevo texto esta vacio, elimino la tarea
    deleteTask(id);
    return;
  }

  t.text = newText;
  saveTasks();
  render();
}

// Filtrar tareas
filterButtons.forEach(btn => {          //Recorro todos los botones de filtro
  btn.addEventListener('click', () => {     //Agrego un evento click a cada boton
    filterButtons.forEach(b => b.classList.remove('active')); //Cuando se hace click en un boton, primero quito la clase active de todos los botones
    btn.classList.add('active');    //Luego le agrego la clase active al boton que se hizo click
    filter = btn.dataset.filter;    //Actualizo la variable global filter con el valor del filtro del boton que se hizo click
    render();
  });
});

// Eventos sobre la lista (delegación)
list.addEventListener('click', e => {  //Agrego un evento click a la lista (ul) para manejar los clicks en los botones de editar, eliminar, guardar y cancelar
  const li = e.target.closest('li.task-item');  //Busco el elemento li mas cercano al elemento que se hizo click (e.target)
  if (!li) return;                          //Si no lo encuentro, salgo de la funcion
  const id = li.dataset.id;                  //Obtengo el id de la tarea desde el atributo data-id del li

  if (e.target.classList.contains('delete-btn')) { //Si el elemento que se hizo click tiene la clase delete-btn, es porque se hizo click en el boton eliminar, entonces elimino la tarea con ese id
    deleteTask(id);
  } else if (e.target.classList.contains('cancel-btn')) { //Si el elemento que se hizo click tiene la clase cancel-btn, es porque se hizo click en el boton cancelar, entonces solo vuelvo a renderizar la lista para cancelar la edicion
    render();
  } else if (e.target.classList.contains('edit-btn')) { //Si el elemento que se hizo click tiene la clase edit-btn, es porque se hizo click en el boton editar, entonces inicio la edicion de la tarea con ese id
    startEdit(li, id);
  } else if (e.target.classList.contains('save-btn')) { //Si el elemento que se hizo click tiene la clase save-btn, es porque se hizo click en el boton guardar
    const inputEdit = li.querySelector('.edit-input');    //Entronces busco el input de editar dentro del li
    if (inputEdit) finishEdit(li, id, inputEdit.value.trim());  //Si lo encuentro, llamo a la funcion finishEdit para guardar los cambios
  }
});

// Evento checkbox
list.addEventListener('change', e => {  //Agrego un evento change a la lista (ul) para manejar los cambios en los checkboxes
  if (e.target.classList.contains('task-checkbox')) {  //Si el elemento que cambio tiene la clase task-checkbox, es porque se cambio el estado de un checkbox
    const id = e.target.closest('li').dataset.id;  //Busco el id de la tarea desde el atributo data-id del li mas cercano al checkbox que cambio
    toggleComplete(id, e.target.checked);  //Llamo a la funcion toggleComplete para actualizar el estado de la tarea con ese id, pasando el valor del checkbox (true o false)
  }
});

// Borrar completadas
clearCompletedBtn.addEventListener('click', () => {  //Agrego un evento click al boton para borrar todas las tareas completadas
  tasks = tasks.filter(t => !t.completed);  //Creo un nuevo arreglo con todas las tareas que no estan completadas (elimino las completadas)
  saveTasks(); 
  render();
});

// Formulario añadir tarea
form.addEventListener('submit', e => {  //Agrego un evento submit al formulario para manejar la adicion de nuevas tareas
  e.preventDefault();                //Evito que se envie el formulario y se recargue la pagina
  const text = input.value.trim();  //Obtengo el texto del input y le quito los espacios en blanco al inicio y al final
  if (!text) return;               //Si el texto esta vacio, salgo de la funcion
  addTask(text);               //Llamo a la funcion addTask para agregar la nueva tarea
  input.value = '';            //Limpio el input
});

// Inicializar
document.addEventListener('DOMContentLoaded', () => {  //Cuando el DOM este completamente cargado, cargo las tareas desde localStorage y renderizo la lista
  loadTasks();
  render();
});
