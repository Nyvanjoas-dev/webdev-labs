const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

// Part A — a callback runs later, when the timer finishes.
function delay(message, seconds, callback) {
  setTimeout(() => {
    log(message);
    callback();
  }, seconds * 1000);
}

// Part A — the example from the lab.
function partA() {
  log("--- Part A ---");
  delay("Hello!", 2, () => {
    log("Finished");
  });
}

// Part B — one second between each step, each step starts the next one.
function partB() {
  log("--- Part B ---");

  const steps = ["Step 1", "Step 2", "Step 3"];
  let index = 0;

  function nextStep() {
    if (index === steps.length) {
      log("Done!");
      return;
    }
    delay(steps[index], 1, () => {
      index += 1;
      nextStep();
    });
  }

  nextStep();
}

// Part C — the same sequence written with nested callbacks (the problem).
function partC() {
  log("--- Part C ---");

  delay("Step 1", 1, () => {
    delay("Step 2", 1, () => {
      delay("Step 3", 1, () => {
        log("Done!");
      });
    });
  });
}

// Run the parts one after the other.
partA();
setTimeout(partB, 2500);
setTimeout(partC, 6000);
