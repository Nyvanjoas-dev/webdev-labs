const button = document.querySelector("#load");
const status = document.querySelector("#status");
const coursesList = document.querySelector("#courses");
const announcementsList = document.querySelector("#announcements");
const simulateFailure = document.querySelector("#simulate-failure");

function getCourses(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("The courses service failed."));
        return;
      }
      resolve([
        { code: "CS210", title: "Web Development" },
        { code: "CS220", title: "Mobile Development" },
      ]);
    }, 1500);
  });
}

function getAnnouncements() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { title: "Exam registration opens Monday" },
        { title: "Lab 7 deadline moved to Friday" },
      ]);
    }, 1000);
  });
}

function renderCourses(courses) {
  coursesList.replaceChildren();

  courses.forEach((course) => {
    const item = document.createElement("li");
    item.textContent = `${course.code} — ${course.title}`;
    coursesList.append(item);
  });
}

function renderAnnouncements(announcements) {
  announcementsList.replaceChildren();

  announcements.forEach((announcement) => {
    const item = document.createElement("li");
    item.textContent = announcement.title;
    announcementsList.append(item);
  });
}

async function loadDashboard() {
  // Step 1 — Loading state.
  status.textContent = "Loading dashboard...";
  coursesList.replaceChildren();
  announcementsList.replaceChildren();
  button.disabled = true;

  const shouldFail = simulateFailure.checked;

  try {
    // Step 2 — parallel requests.
    const [courses, announcements] = await Promise.all([
      getCourses(shouldFail),
      getAnnouncements(),
    ]);

    // Steps 3 and 4 — render both lists.
    renderCourses(courses);
    renderAnnouncements(announcements);
    status.textContent = "Dashboard loaded.";
  } catch (error) {
    // Step 5 — error handling.
    status.textContent = "Could not load the dashboard.";
    console.error(error);
  } finally {
    // Step 6 — restore the button even when something failed.
    button.disabled = false;
  }
}

button.addEventListener("click", loadDashboard);
