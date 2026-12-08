import CourseCard from "./CourseCard.jsx";

function CourseList({ courses, onEnrol, onDrop, onRemove }) {
  if (courses.length === 0) {
    return <p>No courses match your search.</p>;
  }

  return (
    <ul className="course-list">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          onEnrol={onEnrol}
          onDrop={onDrop}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}

export default CourseList;
