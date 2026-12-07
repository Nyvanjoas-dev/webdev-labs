1. `e` stays `" A@B.org "`. A string never changes. `cleanEmail` gives you a new string, and the old one stays the same.

2. `letter(17)` gives "D". 17 is already 10 or more, so JavaScript stops at the first true condition. You must check the biggest grade first.

3. Spread makes a copy of the product. Without it, you would change the original product, and `products[0].price` would become 600 instead of 500.

4. `"title"` without `#` looks for a `<title>` tag, not an id. The first `<title>` is in the `<head>`, so the browser tab text changes and the `<h1>` does not.

5. The new meal shows up on the page and the count becomes 6. Building from data is useful because you only change the data, not the HTML.

6. With `()`, the function runs right away when the page loads, not when you click. The button then does nothing. You must write `addOne` without parentheses.

7. The page reloads when you submit, so your list disappears. `preventDefault()` stops the reload.