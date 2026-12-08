import { useState } from "react";

// Exercise 1 and 2 — the fixed counter, kept as a playground.
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount((value) => value + 1);
  }

  function handlePlusThree() {
    setCount((value) => value + 3);
  }

  function handleLater() {
    setTimeout(() => {
      setCount((value) => value + 1);
    }, 3000);
  }

  console.log("Counter rendered");

  return (
    <div>
      <button onClick={handleClick}>Clicked {count} times</button>{" "}
      <button onClick={handlePlusThree}>+3</button>{" "}
      <button onClick={handleLater}>Later</button>
    </div>
  );
}

export default Counter;
