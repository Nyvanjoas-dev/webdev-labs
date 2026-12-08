const ANNOUNCEMENTS_URL = "https://jsonplaceholder.typicode.com/posts?_limit=4";

const refreshButton = document.querySelector("#refresh");
const simulateFailure = document.querySelector("#simulate-failure");
const status = document.querySelector("#status");
const studentBox = document.querySelector("#student");
const coursesList = document.querySelector("#courses");
const assignmentsList = document.querySelector("#assignments");
const announcementsList = document.querySelector("#announcements");

// ---- Local JSON data (arrays of objects) ----
const student = {
  id: "DAUST-2026-014",
  name: "Yvan-joas Noutchogouin",
  program: "Computer Science",
  semester: "Fall 2026",
};

const courses = [
  { code: "CS210", title: "Web Development", instructor: "Dr. Fall", credits: 3 },
  { code: "CS220", title: "Mobile Development", instructor: "Dr. Sow", credits: 3 },
  { code: "MA201", title: "Linear Algebra", instructor: "Dr. Ba", credits: 3 },
];

const assignments = [
  { title: "Lab 3 — Async JavaScript", course: "CS210", due: "2026-12-10" },
  { title: "React state exercises", course: "CS210", due: "2026-12-12" },
  { title: "Mobile layout prototype", course: "CS220", due: "2026-12-15" },
];

// ---- Asynchronous data ----
function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function fetchAnnouncements(shouldFail) {
  if (shouldFail) {
    throw new Error("The announcements service is unavailable.");
  }

  const response = await fetch(ANNOUNCEMENTS_URL);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}.`);
  }

  const posts = await response.json();

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    summary: post.body.slice(0, 70) + "…",
  }));
}

// ---- Rendering functions ----
function renderStudent(data) {
  studentBox.replaceChildren();

  const name = document.createElement("p");
  name.textContent = data.name;

  const details = document.createElement("p");
  details.textContent = `${data.id} · ${data.program} · ${data.semester}`;

  studentBox.append(name, details);
}

function renderCourses(items) {
  coursesList.replaceChildren();

  items.forEach((course) => {
    const item = document.createElement("li");
    item.textContent = `${course.code} — ${course.title} (${course.credits} credits, ${course.instructor})`;
    coursesList.append(item);
  });
}

function renderAssignments(items) {
  assignmentsList.replaceChildren();

  items.forEach((assignment) => {
    const item = document.createElement("li");
    item.textContent = `${assignment.title} · ${assignment.course} · due ${assignment.due}`;
    assignmentsList.append(item);
  });
}

function renderAnnouncements(items) {
  announcementsList.replaceChildren();

  items.forEach((announcement) => {
    const item = document.createElement("li");

    const title = document.createElement("strong");
    title.textContent = announcement.title;

    const summary = document.createElement("div");
    summary.textContent = announcement.summary;

    item.append(title, summary);
    announcementsList.append(item);
  });
}

// ---- The interaction: load everything, with loading and error states ----
async function loadDashboard() {
  status.textContent = "Loading dashboard...";
  refreshButton.disabled = true;

  [studentBox, coursesList, assignmentsList, announcementsList].forEach((box) =>
    box.replaceChildren(),
  );

  const shouldFail = simulateFailure.checked;

  try {
    const [announcements] = await Promise.all([
      fetchAnnouncements(shouldFail),
      wait(800),
    ]);

    renderStudent(student);
    renderCourses(courses);
    renderAssignments(assignments);
    renderAnnouncements(announcements);

    status.textContent = "Dashboard loaded successfully.";
  } catch (error) {
    status.textContent = "Could not load the dashboard.";
    console.error(error);
  } finally {
    refreshButton.disabled = false;
  }
}

refreshButton.addEventListener("click", loadDashboard);
