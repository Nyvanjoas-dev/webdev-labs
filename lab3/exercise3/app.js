const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

// Returns a Promise that resolves after `seconds`, with a message.
function wait(seconds) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const messages = {
        1: "One second has passed!",
        2: "Two seconds have passed!",
      };
      resolve(messages[seconds] ?? `${seconds} seconds have passed!`);
    }, seconds * 1000);
  });
}

// Part A — consume the Promise with .then().
function partA() {
  log("--- Part A ---");
  wait(2).then(() => {
    log("Two seconds have passed!");
  });
}

// Part B — the Promise resolves a value.
function partB() {
  log("--- Part B ---");
  wait(2).then((message) => {
    log(message);
  });
}

// Part C — chain Promises so each step waits for the previous one.
function partC() {
  log("--- Part C ---");
  log("Start");

  wait(1)
    .then(() => {
      log("1 second");
      return wait(1);
    })
    .then(() => {
      log("2 seconds");
      return wait(1);
    })
    .then(() => {
      log("3 seconds");
    })
    .then(() => {
      log("Finished");
    });
}

partA();
setTimeout(partB, 2500);
setTimeout(partC, 5000);
