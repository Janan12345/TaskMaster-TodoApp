// Step 1 - Getting all elements

const inputTask = document.getElementById('todo-input');
const form = document.getElementById('todo-form');
const todoList = document.getElementById('todo-list');
const addTaskBtn = document.getElementById('add-btn');
const btnFilters = document.querySelectorAll('.filter-btn');
const clearCompeletedBtn = document.getElementById('clear-completed-btn');
const tasksPending = document.getElementById('items-left');

// Step 2 - Creating arrays

let todos = [];
let currentFilter = 'all';

// Step 3 - Rendering function

const renderTodos = function() {
    // Lets clear out the current html in the list injection
    todoList.innerHTML = ``;

    // Lets build the filetered array
    let filtered = []; 
    
    // Lets do a for loop to see which button/filter is active
    for (let i = 0; i < todos.length; i++) {
        if(currentFilter === 'all' ) {
            filtered.push(todos[i]);
        } else if(currentFilter === 'pending' && todos[i].completed === false) {
            filtered.push(todos[i]);
        }
        else if (currentFilter === 'completed' && todos[i].completed === true) {
            filtered.push(todos[i]);
        }
        
    }

    // Lets do a for loop to see through the filtered items

    for (let i = 0; i < filtered.length; i++) {
       const todo = filtered[i];

       // create list element 
       const li = document.createElement(`li`);

       // see if its completed
       if (todo.completed === true) {
        li.className = 'todo-item completed';
       } else {
        li.className = 'todo-item';
      }
      
      // attach unique id to it
      li.setAttribute('data-id', todo.id);

      // Now lets build the inside of the list html element
      // first build checkAttr to see if task is checked
      let checkedAttr = '';
      if (todo.completed === true) {
        checkedAttr = 'checked';
      }

      li.innerHTML = ` 
            <div class="todo-left">
                <input type="checkbox" class="todo-checkbox" ${checkedAttr}>
                <span class="todo-text">${todo.text}</span>
            </div>
            <button class="delete-btn">&times;</button>
            `;

        todoList.append(li);
    
    }

    // Updating the [0] tasks pending

    let pendingTaskCount = 0;
    for (let i = 0; i < todos.length; i++) {
        if (todos[i].completed === false) {
            pendingTaskCount++;
        }        
    }

    // Checking if one task we say Task otherwise Tasks
        tasksPending.textContent = `${pendingTaskCount} ${pendingTaskCount === 1 ? 'task' : 'tasks'} pending`;
}


// Finally adding a task 

form.addEventListener('submit', function(e) {
    e.preventDefault(); // stopping reloading, navigation somewhere

    const text = inputTask.value.trim(); // trim removes spaces? yeah from start or end

    if(!text) return;  // well if no text , then dont do anything

    // Now lets build the task

    // creating an object
    const newTask = {
        id : Date.now().toString(), // string id based on current time (unique)
        text : text,
        completed : false  // in starting
    }
    
    todos.push(newTask); // push the taks at any index i in todos= [];
    inputTask.value='';

    renderTodos(); // redraw

})


// Now we gotta delete the task 

// We gotta listen to the parent element of list --> todo-list

todoList.addEventListener('click', function(e) {
    // listen to the closest

    const item = e.target.closest('.todo-item');
    if(!item) return// clicked somehwere that does not have .todo-item

    const id = item.getAttribute('data-id'); // get the id we stored earlier on the li item (.todo-item)

    // Deleting...

    if (e.target.classList.contains('delete-btn')) {
        let newTodos = [];
        for (let i = 0; i < todos.length; i++) {
            if (todos[i].id !== id) {
                newTodos.push(todos[i]);
            }
        }
        todos = newTodos;
        renderTodos();
    }

    // Toggle complete 
    if (e.target.classList.contains('todo-checkbox') || e.target.classList.contains('todo-text') ) {
        for (let i = 0; i < todos.length; i++) {
            if (todos[i].id == id) {
                todos[i].completed = !todos[i].completed; // flipped
                break; // stopping
            }
            
        }
        renderTodos();
    }

});

// Filter buttons : 

// Looping through all the buttons

for (let i = 0; i < btnFilters.length; i++) {
    btnFilters[i].addEventListener('click' , function(e) {
        
        // remove active from all btns
        
        for (let j = 0; j < btnFilters.length; j++) {
            btnFilters[j].classList.remove('active');            
        }

        // add active to the one clicked

        e.target.classList.add('active');

         // Read which filter this button represents from its data attribute
        currentFilter = e.target.getAttribute('data-filter'); // gets data from html where data-filters are set, currentFilter becomes the one clicked

        renderTodos(); // render the one in corresponding ones
    });
    
}

// Clear compeleted button : 

clearCompeletedBtn.addEventListener('click' , function(e) {
    let newTodos = [];
    for (let i = 0; i < todos.length; i++) {
        if (todos[i].completed === false) {
            newTodos.push(todos[i]);
        }
    }
    todos = newTodos;
    renderTodos();
})




/*

**Delete (`!==`, "not equal"):**
```js
if (todos[i].id !== id) {
    newTodos.push(todos[i]);
}
```
Here you're building a **brand new array** from scratch. Your goal: "keep everything except the one I'm deleting." So you loop through all tasks and ask "is this NOT the one to delete?" — if true, it survives into `newTodos`. The matching task simply never gets pushed, so it disappears. You're not touching the original objects at all — you're just choosing which ones make it into the new array.

**Toggle (`===`, "equal"):**
```js
if (todos[i].id === id) {
    todos[i].completed = !todos[i].completed;
    break;
}
```
Here you're **not removing anything** — the array stays the same length, same objects, same order. You just need to reach into *one specific object* and change one property on it. So your goal is the opposite: "find the ONE task that matches, so I can edit it." That's why it's `===` — you're searching *for* a match, not filtering it out.

**The pattern in one line:**
- Removing something → loop and keep everything that does**n't** match (`!==`)
- Editing something → loop and find the thing that **does** match (`===`), then stop (`break`)

Same loop shape, opposite question, because delete builds a new list and toggle edits an existing item.

*/