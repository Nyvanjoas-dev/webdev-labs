import { useEffect, useState } from "react";

// Exercise 9 — the timer lives in an effect, with a cleanup.
function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    console.log("setup: start the timer");
    const id = setInterval(() => setNow(new Date()), 1000);

    return () => {
      clearInterval(id);
      console.log("cleanup: stop the timer");
    };
  }, []);

  return <p>{now.toLocaleTimeString()}</p>;
}

export default Clock;
