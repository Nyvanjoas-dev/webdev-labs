const USERS_URL = "https://jsonplaceholder.typicode.com/users";

const form = document.querySelector("#search-form");
const input = document.querySelector("#search");
const status = document.querySelector("#status");
const results = document.querySelector("#results");

function showMessage(message) {
  status.textContent = message;
}

function renderUsers(users) {
  results.replaceChildren();

  users.forEach((user) => {
    const item = document.createElement("li");

    const name = document.createElement("strong");
    name.textContent = user.name;

    const email = document.createElement("div");
    email.textContent = user.email;

    item.append(name, email);
    results.append(item);
  });
}

form.addEventListener("submit", async (event) => {
  // 1. Prevent the default form behaviour.
  event.preventDefault();

  // 2. Read the search value.
  const query = input.value.trim();

  // 3. Show a loading message.
  showMessage("Searching...");
  results.replaceChildren();

  try {
    // 4. Fetch users.
    const response = await fetch(USERS_URL);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }

    const users = await response.json();

    // 5. Filter by name, ignoring case.
    const matches = users.filter((user) =>
      user.name.toLowerCase().includes(query.toLowerCase()),
    );

    // 7. Handle an empty result.
    if (matches.length === 0) {
      showMessage("No users found.");
      return;
    }

    // 6. Render the matches.
    renderUsers(matches);
    showMessage(`Found ${matches.length} user(s).`);
  } catch (error) {
    // 8. Handle errors.
    showMessage("Could not load users.");
    console.error(error);
  }
});
