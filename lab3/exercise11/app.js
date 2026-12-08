const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

// From the lab: the delay is random, so the order is unpredictable.
function search(query) {
  const delay = Math.random() * 3000;

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Results for "${query}"`);
    }, delay);
  });
}

function delayedSearch(query, delay) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Results for "${query}"`);
    }, delay);
  });
}

// Two searches started together: whichever timer finishes first prints first.
async function demoRandomOrder() {
  log("--- Random order (the lab) ---");

  await Promise.all([
    search("web").then((result) => log(result)),
    search("web development").then((result) => log(result)),
  ]);
}

// The problem, made deterministic: the old request is slower and overwrites
// the newer result.
async function demoRawRace() {
  log("--- Raw race: the stale answer overwrites the new one ---");

  await Promise.all([
    delayedSearch("web", 1200).then((result) => {
      log(`display (old request): ${result}`);
    }),
    delayedSearch("web development", 300).then((result) => {
      log(`display (new request): ${result}`);
    }),
  ]);
}

// The fix: keep a counter and ignore any answer that is not the latest one.
async function demoGuardedRace() {
  log("--- Guarded race: only the newest answer is displayed ---");

  let latestRequestId = 0;

  function searchLatest(query, delay) {
    const requestId = (latestRequestId += 1);

    return delayedSearch(query, delay).then((result) => {
      if (requestId !== latestRequestId) {
        log(`ignored stale answer: ${result}`);
        return;
      }
      log(`display: ${result}`);
    });
  }

  await Promise.all([
    searchLatest("web", 1200),
    searchLatest("web development", 300),
  ]);
}

async function main() {
  await demoRandomOrder();
  await demoRawRace();
  await demoGuardedRace();
  log("Done.");
}

main();
