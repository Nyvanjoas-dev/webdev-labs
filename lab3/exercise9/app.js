const output =
  typeof document !== "undefined" ? document.querySelector("#output") : null;

function log(message) {
  console.log(message);
  if (output) {
    output.textContent += `${message}\n`;
  }
}

function getCourses() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Courses loaded");
    }, 2000);
  });
}

function getNews() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("News loaded");
    }, 1000);
  });
}

function getEvents() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Events loaded");
    }, 1500);
  });
}

// Part A — one after the other: 2 s + 1 s + 1.5 s.
async function loadSequentially() {
  log("--- Part A — sequential ---");
  const start = Date.now();

  console.time("sequential");

  const courses = await getCourses();
  const news = await getNews();
  const events = await getEvents();

  log(courses);
  log(news);
  log(events);

  console.timeEnd("sequential");
  log(`Sequential total: ~${Date.now() - start} ms (≈ 4500 ms)`);
}

// Part B — all at the same time: the total is the longest wait (2 s).
async function loadInParallel() {
  log("--- Part B — parallel ---");
  const start = Date.now();

  console.time("parallel");

  const [courses, news, events] = await Promise.all([
    getCourses(),
    getNews(),
    getEvents(),
  ]);

  log(courses);
  log(news);
  log(events);

  console.timeEnd("parallel");
  log(`Parallel total: ~${Date.now() - start} ms (≈ 2000 ms)`);
}

async function main() {
  await loadSequentially();
  await loadInParallel();
}

main();
