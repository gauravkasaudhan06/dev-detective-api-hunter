# Prompts.md // Developer Battle Diagnostics & Prompt Journal

This document journals the implementation architecture and explains the core asynchronous programming concepts underpinning the "Dev-Detective" client.

---

## 1. Core Engineering Concepts & Explanations

### Asynchronous JavaScript: Promises & Async/Await

In JavaScript, operations like fetching data from a remote server (like the GitHub API) are **asynchronous**. If we made these network calls synchronously, the browser execution thread would block (freeze) until the server sent a response, creating a terrible user experience.

#### What is a Promise?
A `Promise` is an object representing the eventual completion (or failure) of an asynchronous operation and its resulting value. It exists in one of three states:
- **Pending**: Initial state; the operation has not completed yet.
- **Fulfilled**: The operation completed successfully, yielding a result.
- **Rejected**: The operation failed, yielding an error/reason.

#### Async/Await Syntax
`async/await` is syntactic sugar on top of Promises, introduced in ES2017 to write asynchronous code that reads like synchronous code:
- **`async` keyword**: Declares that a function returns a Promise and allows the use of the `await` keyword inside it.
- **`await` keyword**: Pauses the execution of the async function until the awaited Promise resolves (or rejects).

Example block from our codebase:
```javascript
async function fetchUserData(username) {
  // fetch returns a Promise, which we await
  const response = await fetch(`https://api.github.com/users/${username}`, getRequestHeaders());
  
  if (response.status === 404) {
    // Handling 404 cleanly by throwing a custom error to be caught by the calling function
    throw new Error(`UserNotExists:${username}`);
  }
  ...
}
```

---

## 2. Advanced Orchestration: `Promise.all()`

In **Battle Mode**, we need to fetch data for two different developers simultaneously. 

### Why not await sequentially?
If we do:
```javascript
const profile1 = await fetchUserData(user1); // Takes ~500ms
const profile2 = await fetchUserData(user2); // Takes ~500ms (Total = 1000ms)
```
This is called **sequential blocking**; the second fetch doesn't start until the first one fully completes.

### The Concurrent Solution
By using `Promise.all()`, we trigger both fetches in parallel, resolving only when all sub-promises resolve:
```javascript
// Triggers both requests at the exact same time
const [profile1, profile2] = await Promise.all([
  fetchUserData(user1),
  fetchUserData(user2)
]); // Total time = ~500ms (max of the two)
```

If **either** of the promises rejects (e.g. User 1 is 404), `Promise.all` immediately rejects. We catch this cleanly, identify which user triggered the error, and display a user-friendly error UI instead of crashing the client application.

---

## 3. GitHub API Handling (Rate Limits & Headers)

GitHub restricts unauthenticated requests to **60 requests per hour** per IP address. When exceeded, the API returns a `403 Forbidden` with the message `API rate limit exceeded`.

To address this, we added an **API Configuration Settings panel** in the header.
- The user can input a **GitHub Personal Access Token (PAT)**.
- The PAT is stored in `localStorage` so it persists across refreshes.
- When making fetches, we conditionally append the header:
  ```javascript
  const headers = {
    'Accept': 'application/vnd.github.v3+json'
  };
  if (pat) {
    headers['Authorization'] = `token ${pat}`;
  }
  ```
Using a PAT increases the rate limit to **5,000 requests per hour**, resolving rate-limiting errors during intense battle testing.
