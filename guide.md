

Rewrite guide using only what Abdullah knows — for loops instead of .filter/.map/.forEach, no spread operator
bash

cat > /mnt/user-data/outputs/guide_abdullah.md << 'EOF'
# TaskMaster Build Guide — Abdullah's Version

You already have the HTML and CSS done. Your only job now is to fill in `script.js`.
You've already written Step 1. Here's the rest, phase by phase.

---

## What you already have (Step 1 ✅)

```js
const inputTask = document.getElementById('todo-input');
const form = document.getElementById('todo-form');
const todoList = document.getElementById('todo-list');
const addTaskBtn = document.getElementById('add-btn');
const btnFilters = document.querySelectorAll('.filter-btn');
```

Good. Add two more lines right below — you're missing the footer elements:

```js
const itemsLeft = document.getElementById('items-left');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
```

---

## Step 2 — Create your state (the app's "memory")

Right after your selectors, add these two variables:

```js
let todos = [];            // This array will hold all your tasks
let currentFilter = 'all'; // Tracks which filter button is active right now
```

**Why an array of objects?**
Each task is an object with three properties:

```js
{
    id: '1717325492100',  // A unique number so we can find this task later
    text: 'Read docs',    // The task text the user typed
    completed: false      // Is it done? Starts as false
}
```

Your `todos` array will hold many of these objects. Think of it like a list of student records — each record has a name, grade, etc.

---

## Step 3 — The render function (the "drawing" function)

This is the heart of the app. Every time ANYTHING changes, you call this one function and it redraws the whole list from scratch.

```js
function renderTodos() {
    // 1. Wipe whatever is currently in the list
    todoList.innerHTML = '';

    // 2. Build a filtered version of todos based on which button is active
    let filtered = [];

    for (let i = 0; i < todos.length; i++) {
        if (currentFilter === 'all') {
            filtered.push(todos[i]);
        } else if (currentFilter === 'pending' && todos[i].completed === false) {
            filtered.push(todos[i]);
        } else if (currentFilter === 'completed' && todos[i].completed === true) {
            filtered.push(todos[i]);
        }
    }

    // 3. Loop through filtered and build each list item
    for (let i = 0; i < filtered.length; i++) {
        const todo = filtered[i];

        const li = document.createElement('li');

        // Add the 'completed' class only if the task is done
        if (todo.completed === true) {
            li.className = 'todo-item completed';
        } else {
            li.className = 'todo-item';
        }

        // Attach the unique ID onto the HTML element so we can find it later
        li.setAttribute('data-id', todo.id);

        // Build the inside HTML of the list item
        // The checked attribute on the checkbox — only add it if task is completed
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

    // 4. Update the "X tasks pending" counter at the bottom
    let pendingCount = 0;
    for (let i = 0; i < todos.length; i++) {
        if (todos[i].completed === false) {
            pendingCount++;
        }
    }

    // Ternary: if only 1 pending task, say "task", otherwise say "tasks"
    itemsLeft.textContent = `${pendingCount} ${pendingCount === 1 ? 'task' : 'tasks'} pending`;
}
```

**NEW THING — `data-id` attribute:**
`li.setAttribute('data-id', todo.id)` stores the task's ID directly on the HTML element.
Later when someone clicks delete, you read it back with `getAttribute('data-id')` to know WHICH task to delete.
You used this exact pattern in the Shopping Cart project.

---

## Step 4 — Add a task (form submit)

```js
form.addEventListener('submit', function(e) {
    e.preventDefault(); // Stops the page from refreshing (you know this from Pig Game)

    const text = inputTask.value.trim(); // .trim() removes extra spaces from start/end
    if (!text) return;                   // If input is empty, do nothing and stop

    // Build the new task object
    const newTodo = {
        id: Date.now().toString(), // Date.now() gives a unique number based on current time
        text: text,
        completed: false
    };

    todos.push(newTodo);  // Add the new task object to your state array
    inputTask.value = ''; // Clear the input box
    renderTodos();        // Redraw the list
});
```

**NEW THING — `Date.now()`:**
`Date.now()` returns the number of milliseconds since Jan 1, 1970. It's always unique because time is always moving forward. We use it as a simple unique ID. `.toString()` just converts the number to a string.

---

## Step 5 — Delete and toggle tasks (event delegation)

You have this from Shopping Cart. Instead of adding a click listener to every single delete button, you put ONE listener on the parent `<ul>`. When something inside gets clicked, the click "bubbles up" to the `<ul>` and you check what was actually clicked.

```js
todoList.addEventListener('click', function(e) {
    // .closest() climbs up from whatever was clicked to find the parent <li>
    // You used this in Shopping Cart
    const item = e.target.closest('.todo-item');
    if (!item) return; // Clicked somewhere that has no task item — do nothing

    const id = item.getAttribute('data-id'); // Read the ID we stored earlier

    // --- DELETE ---
    if (e.target.classList.contains('delete-btn')) {
        // Loop through todos and rebuild the array WITHOUT this task
        let newTodos = [];
        for (let i = 0; i < todos.length; i++) {
            if (todos[i].id !== id) {       // Keep every task EXCEPT the one we're deleting
                newTodos.push(todos[i]);
            }
        }
        todos = newTodos; // Replace the old array with the new one
        renderTodos();
    }

    // --- TOGGLE COMPLETE ---
    if (e.target.classList.contains('todo-checkbox') ||
        e.target.classList.contains('todo-text')) {

        // Loop through todos and flip the completed status of the matching task
        for (let i = 0; i < todos.length; i++) {
            if (todos[i].id === id) {
                // Flip: if it was true make it false, if false make it true
                todos[i].completed = !todos[i].completed;
                break; // Found it, no need to keep looping
            }
        }
        renderTodos();
    }
});
```

**`!todos[i].completed` — the NOT operator on a boolean:**
If `completed` is `false`, then `!false` = `true`. If it was `true`, then `!true` = `false`. It flips it.

---

## Step 6 — Filter buttons

You have a `btnFilters` NodeList (from `querySelectorAll`). Loop through it and add a listener to each button — same pattern you've used before.

```js
for (let i = 0; i < btnFilters.length; i++) {
    btnFilters[i].addEventListener('click', function(e) {

        // Remove 'active' class from ALL filter buttons first
        for (let j = 0; j < btnFilters.length; j++) {
            btnFilters[j].classList.remove('active');
        }

        // Add 'active' only to the button that was just clicked
        e.target.classList.add('active');

        // Read which filter this button represents from its data attribute
        currentFilter = e.target.getAttribute('data-filter');

        renderTodos(); // Redraw with the new filter applied
    });
}
```

---

## Step 7 — Clear completed button

```js
clearCompletedBtn.addEventListener('click', function() {
    // Rebuild todos keeping only tasks that are NOT completed
    let newTodos = [];
    for (let i = 0; i < todos.length; i++) {
        if (todos[i].completed === false) {
            newTodos.push(todos[i]);
        }
    }
    todos = newTodos;
    renderTodos();
});
```

This is the same delete loop pattern from Step 5 — just keeping the opposite ones.

---

## The golden rule of this whole app

Every event handler does the same two things:

1. **Change the state** — update `todos[]` or `currentFilter`
2. **Call `renderTodos()`** — redraw everything

You never touch the DOM directly to add/remove tasks. Always go through state first.

---

## New things this project introduces (not in your notes yet)

| Thing | What it does | Example |
|---|---|---|
| `Date.now()` | Returns unique number based on current time | `id: Date.now().toString()` |
| `'string'.trim()` | Removes whitespace from start and end | `' hello '.trim()` → `'hello'` |
| `.setAttribute('data-id', value)` | Stores data on an HTML element | `li.setAttribute('data-id', '123')` |
| `.getAttribute('data-id')` | Reads that stored data back | `item.getAttribute('data-id')` |
| `innerHTML` | Injects HTML string into an element | `li.innerHTML = '<span>hi</span>'` |
| `createElement('li')` | Creates a new element in memory | `const li = document.createElement('li')` |
| `.append(element)` | Adds created element into the DOM | `todoList.append(li)` |
| `.closest('.class')` | Climbs up DOM to find nearest matching parent | `e.target.closest('.todo-item')` |

The last four you already saw in Shopping Cart. The first four are new but simple.

---

## Testing checklist

- [ ] Type a task and press Enter — it appears in the list
- [ ] Click the checkbox — task gets a strikethrough
- [ ] Click the task text — also toggles complete/incomplete
- [ ] Click ✕ — task disappears
- [ ] Click Pending — only incomplete tasks show
- [ ] Click Completed — only completed tasks show
- [ ] Click All — everything shows again
- [ ] Bottom counter updates correctly
- [ ] "Clear Completed" removes only the done tasks
