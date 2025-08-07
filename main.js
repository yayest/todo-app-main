"use strict";

// THEMES
const themeSelect = document.getElementById("theme");
const prefersDarkMode = window.matchMedia(
  "(prefers-color-scheme: dark)"
).matches;
const themeStorage = localStorage.getItem("theme");

if (themeStorage) {
  updateTheme(themeStorage);
  themeSelect.children[themeStorage].checked = true;
} else if (prefersDarkMode) {
  themeSelect.children.dark.checked = true;
  updateTheme("dark");
} else {
  themeSelect.children.light.checked = true;
}

function updateTheme(selectedTheme) {
  document.documentElement.setAttribute("data-theme", selectedTheme);
}

themeSelect.addEventListener("change", (event) => {
  const selectedTheme = event.target.value;

  if (!document.startViewTransition) {
    updateTheme(selectedTheme);
    localStorage.setItem("theme", selectedTheme);
    return;
  }

  document.startViewTransition(() => {
    updateTheme(selectedTheme);
    localStorage.setItem("theme", selectedTheme);
  });
});

// TODOS
const items = document.getElementById("items");
const app = document.getElementById("app");

function createTestTodos() {
  const todos = {
    todo1754407165800: {
      text: "Jog around the park 3x",
      checked: true,
      order: 1,
    },
    todo1754407165801: {
      text: "10 minutes meditation",
      checked: false,
      order: 2,
    },
    todo1754407165802: {
      text: "Read for 1 hour",
      checked: true,
      order: 3,
    },
    todo1754407165803: {
      text: "Pick up groceries",
      checked: false,
      order: 4,
    },
    todo1754407165804: {
      text: "Complete Todo App on Frontend Mentor",
      checked: false,
      order: 5,
    },
    todo1754407165805: {
      text: "Complete online JavaScript course",
      checked: false,
      order: 6,
    },
  };

  if (!localStorage.getItem("testTodos")) {
    localStorage.setItem("todos", JSON.stringify(todos));
    localStorage.setItem("testTodos", true);
  }
}

createTestTodos();

function appendItem(key, text, order, checked) {
  const templateItem = document.getElementById("item");
  const cloneTemplate = templateItem.cloneNode(true).content;
  const id = "todo" + Date.now();
  key ??= id;
  order ??= 100;
  checked ??= false;
  const input = cloneTemplate.querySelector("input");
  const label = cloneTemplate.querySelector("label");
  const button = cloneTemplate.querySelector("button");

  input.setAttribute("id", key);
  input.checked = checked;
  label.setAttribute("for", key);
  label.textContent = text;
  button.setAttribute("data-id", key);

  items.append(cloneTemplate);

  return key;
}

function createTodo(key, value) {
  const todos = getTodos();
  todos[key] = {
    text: value,
    checked: false,
    order: 100,
  };
  setTodos(todos);
  activeTodos(todos);
}

function deleteTodo(key) {
  const todos = getTodos();
  delete todos[key];
  setTodos(todos);
  activeTodos(todos);
}

function updateTodoChecked(key) {
  const todos = getTodos();
  todos[key].checked = !todos[key].checked;
  setTodos(todos);
  activeTodos(todos);
}

function getTodos() {
  return JSON.parse(localStorage.getItem("todos"));
}

function setTodos(todos) {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function clearCompleted() {
  const todos = getTodos();

  let values = Object.entries(todos).filter(
    ([key, value]) => value.checked === false
  );
  const filteredObject = Object.fromEntries(values);
  setTodos(filteredObject);
}

function viewTodos(value) {
  const todos = getTodos();
  const filteredObject = Object.entries(todos);

  filteredObject.sort(
    ([key, value], [keyB, valueB]) => value.order - valueB.order
  );

  activeTodos(todos);

  value ??= "all";
  items.innerHTML = "";

  switch (value) {
    case "all":
      filteredObject.filter(([key, value]) =>
        appendItem(key, value.text, value.order, value.checked)
      );
      break;
    case "active":
      filteredObject.filter(([key, value]) => {
        if (value.checked === false) {
          appendItem(key, value.text, value.order, value.checked);
        }
      });
      break;
    case "completed":
      filteredObject.filter(([key, value]) => {
        if (value.checked === true) {
          appendItem(key, value.text, value.order, value.checked);
        }
      });
      break;
  }
}

function activeTodos(todos) {
  const active = Object.entries(todos).filter(
    ([key, value]) => value.checked === false
  );
  const count = document.getElementById("count");
  count.children[0].firstChild.textContent = active.length;
}

viewTodos();

const eventTypes = ["click", "focusin"];

eventTypes.forEach((eventType) => {
  app.addEventListener(eventType, (event) => {
    if (event.target.matches("#todo")) {
      event.target.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          if (!event.target.value) return;

          const key = appendItem(null, event.target.value, null, null);
          createTodo(key, event.target.value);

          event.target.value = "";
        }
      });
    }
  });
});

app.addEventListener("click", (event) => {
  if (event.target.closest(".item > input")) {
    const key = event.target.closest(".item > input").id;
    updateTodoChecked(key);
  }

  if (event.target.closest(".item > button")) {
    const key = event.target.closest("button").dataset.id;
    deleteTodo(key);
    event.target.closest(".item").remove();
  }

  if (event.target.closest(".filter > label")) {
    viewTodos(event.target.value);
  }

  if (event.target.matches("#clear")) {
    clearCompleted();
    viewTodos();
  }
});

// DRAG
items.addEventListener("dragstart", (event) => {
  if (event.target.closest(".item")) {
    event.target.closest(".item").classList.add("draggable");
  }
});

items.addEventListener("dragend", (event) => {
  event.target.classList.remove("draggable");
  orders();
});

items.addEventListener("dragover", (event) => {
  event.preventDefault();

  const afterElement = getDragAfterElement(items, event.clientY);
  const draggedElement = document.querySelector(".draggable");

  if (afterElement == null) {
    items.appendChild(draggedElement);
  } else {
    items.insertBefore(draggedElement, afterElement);
  }
});

function getDragAfterElement(containerItems, y) {
  const draggableElements = [
    ...containerItems.querySelectorAll(".item:not(.draggable)"),
  ];

  return draggableElements.reduce(
    (closest, item) => {
      const box = item.getBoundingClientRect();

      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: item };
      } else {
        return closest;
      }
    },
    {
      offset: Number.NEGATIVE_INFINITY,
    }
  ).element;
}

function orders() {
  const items = document.getElementById("items");
  const todos = getTodos();

  let values = Object.entries(todos).filter(([id, data]) => {
    return Object.entries([...items.children]).filter(([key, value]) => {
      if (id === value.children.todo.id) {
        data.order = key;
      }
    });
  });

  const ordersObject = Object.fromEntries(values);
  setTodos(ordersObject);
}
