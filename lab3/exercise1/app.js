// Prints to the DevTools Console and, when the page is open, to the page too.
const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

// ---- Part A — Predict the output ----
function partA() {
  log("--- Part A ---");
  log("A");

  setTimeout(() => {
    log("B");
  }, 0);

  log("C");
}

// ---- Part B — Add more timers ----
function partB() {
  log("--- Part B ---");
  log("1");

  setTimeout(() => {
    log("2");
  }, 1000);

  setTimeout(() => {
    log("3");
  }, 0);

  log("4");
}

// ---- Part C — Build a timeline ----
function partC() {
  log("--- Part C ---");
  log("Start");

  setTimeout(() => {
    log("Timer 1");
  }, 2000);

  setTimeout(() => {
    log("Timer 2");
  }, 1000);

  log("End");
}

// Run the three parts one after the other so their timers do not overlap.
partA();
setTimeout(partB, 100);
setTimeout(partC, 1500);
