const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

// Resolves or rejects, randomly, like a real network request.
function checkServer() {
  return new Promise((resolve, reject) => {
    if (Math.random() < 0.5) {
      resolve("Server is online");
    } else {
      reject("Server is unavailable");
    }
  });
}

// Part A — .then() for success, .catch() for failure.
function partA() {
  log("--- Part A ---");

  checkServer()
    .then((message) => {
      log(message);
    })
    .catch((error) => {
      log(`Error: ${error}`);
    });
}

// Part B — .finally() runs in both cases.
function partB() {
  log("--- Part B ---");

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    checkServer()
      .then((message) => {
        log(`Attempt ${attempt}: ${message}`);
      })
      .catch((error) => {
        log(`Attempt ${attempt}: ${error}`);
      })
      .finally(() => {
        log(`Attempt ${attempt}: Request finished.`);
      });
  }
}

partA();
setTimeout(partB, 100);
