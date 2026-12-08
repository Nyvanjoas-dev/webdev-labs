const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

function wait(seconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, seconds * 1000);
  });
}

function waitAndMaybeFail(seconds, shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("The step failed."));
      } else {
        resolve();
      }
    }, seconds * 1000);
  });
}

// Part A — the Promise chain, rewritten with async/await.
async function run() {
  log("--- Part A ---");

  await wait(1);
  log("Step 1");

  await wait(1);
  log("Step 2");

  await wait(1);
  log("Step 3");
}

// Part B — errors are handled with try/catch.
async function runWithError(shouldFail) {
  try {
    await waitAndMaybeFail(1, shouldFail);
    log("Success: the step completed.");
  } catch (error) {
    log(`Caught: ${error.message}`);
  }
}

async function main() {
  await run();

  log("--- Part B ---");
  await runWithError(false);
  await runWithError(true);

  log("Done.");
}

main();
