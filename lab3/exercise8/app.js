const USERS_URL = "https://jsonplaceholder.typicode.com/users";
const MISSING_URL = "https://jsonplaceholder.typicode.com/does-not-exist";

const status = document.querySelector("#status");
const list = document.querySelector("#users");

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

async function loadUsers(url) {
  // Before the request.
  status.textContent = "Loading...";
  list.replaceChildren();

  let finalMessage = "Users loaded successfully";

  try {
    const response = await fetch(url);

    // fetch does not reject on 404, so check response.ok ourselves.
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }

    const users = await response.json();
    renderUsers(users);
    finalMessage = `Users loaded successfully (${users.length}).`;
  } catch (error) {
    finalMessage = "Could not load users.";
    console.error(error);
  } finally {
    // When everything is finished, update the loading message.
    status.textContent = finalMessage;
  }
}

document.querySelector("#load-good").addEventListener("click", () => {
  loadUsers(USERS_URL);
});

document.querySelector("#load-bad").addEventListener("click", () => {
  loadUsers(MISSING_URL);
});

loadUsers(USERS_URL);
