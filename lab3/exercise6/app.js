const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;
const status =
  typeof document !== "undefined" ? document.querySelector("#status") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

function setStatus(message) {
  if (status) {
    status.textContent = message;
  }
}

// Part A, B and C — make the request, read status/ok, then parse the body.
async function loadUsers() {
  log("--- /users ---");

  const response = await fetch("https://jsonplaceholder.typicode.com/users");

  log(`status: ${response.status}`);
  log(`ok: ${response.ok}`);
  log(`content-type: ${response.headers.get("content-type")}`);

  const users = await response.json();

  log(`users: ${users.length} objects`);
  users.forEach((user) => {
    log(`${user.id} — ${user.name} <${user.email}>`);
  });
}

// Part B — a URL that does not exist.
async function loadMissing() {
  log("--- /does-not-exist ---");

  const response = await fetch(
    "https://jsonplaceholder.typicode.com/does-not-exist",
  );

  log(`status: ${response.status}`);
  log(`ok: ${response.ok}`);
  log(`content-type: ${response.headers.get("content-type")}`);

  const text = await response.text();
  log(`body: ${text.slice(0, 80)}`);
}

async function main() {
  setStatus("Loading users…");
  try {
    await loadUsers();
  } catch (error) {
    log(`Request failed: ${error.message}`);
  }

  try {
    await loadMissing();
  } catch (error) {
    log(`Request failed: ${error.message}`);
  }

  setStatus("Finished. Open DevTools → Network to inspect both responses.");
}

main();
