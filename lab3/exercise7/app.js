const status = document.querySelector("#status");
const list = document.querySelector("#users");

// Displaying is a separate job from loading.
function renderUsers(users) {
  list.replaceChildren();

  users.forEach((user) => {
    const item = document.createElement("li");

    const name = document.createElement("strong");
    name.textContent = user.name;

    const email = document.createElement("div");
    email.textContent = user.email;

    item.append(name, email);
    list.append(item);
  });
}

async function loadUsers() {
  try {
    // 1. Request.
    const response = await fetch("https://jsonplaceholder.typicode.com/users");

    // 2. Check the response: fetch does not reject on 404 or 500.
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }

    // 3. Parse the JSON body (another asynchronous step).
    const users = await response.json();

    // 4. Render.
    renderUsers(users);

    // 7. Update the status message.
    status.textContent = `Users loaded successfully (${users.length}).`;
  } catch (error) {
    status.textContent = `Could not load users. ${error.message}`;
  }
}

loadUsers();
