// script.js
const usersList = document.getElementById("users");
const postsList = document.getElementById("posts");
const commentsDiv = document.getElementById("comments");
const loadingDiv = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const userSearch = document.getElementById("userSearch");
const postSearch = document.getElementById("postSearch");
const userForm = document.getElementById("userForm");
const postForm = document.getElementById("postForm");

let users = [];
let posts = [];
let currentUserId = null;

function showLoading() {
  loadingDiv.classList.remove("hidden");
}
function hideLoading() {
  loadingDiv.classList.add("hidden");
}
function showError(message) {
  errorDiv.textContent = message;
  errorDiv.classList.remove("hidden");
  setTimeout(() => errorDiv.classList.add("hidden"), 3000);
}

async function loadUsers() {
  showLoading();
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users");
    if (!response.ok) throw new Error("Failed to load users");
    users = await response.json();
    displayUsers(users);
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

function displayUsers(usersArray) {
  usersList.innerHTML = usersArray
    .map((user) => `<li data-user-id="${user.id}">${user.name}</li>`)
    .join("");
}

async function loadPosts(userId) {
  showLoading();
  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
    );
    if (!response.ok) throw new Error("Failed to load posts");
    posts = await response.json();
    displayPosts(posts);
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

function displayPosts(postsArray) {
  postsList.innerHTML = postsArray
    .map((post) => `<li data-post-id="${post.id}">${post.title}</li>`)
    .join("");
}

function displayComments(comments) {
  commentsDiv.innerHTML = comments
    .map((c) => `<div class="comment"><h4>${c.name}</h4><p>${c.body}</p></div>`)
    .join("");
}

userSearch.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = users.filter((u) => u.name.toLowerCase().includes(query));
  displayUsers(filtered);
});

postSearch.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = posts.filter((p) => p.title.toLowerCase().includes(query));
  displayPosts(filtered);
});

usersList.addEventListener("click", (e) => {
  const userId = e.target.dataset.userId;
  if (userId) {
    currentUserId = userId;
    loadPosts(userId);
    document.getElementById("postFormContainer").classList.remove("hidden");
  }
});

postsList.addEventListener("click", (e) => {
  const postId = e.target.dataset.postId;
  if (postId) loadComments(postId);
});

// --- Create User ---
userForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("newUserName").value.trim();
  const email = document.getElementById("newUserEmail").value.trim();
  if (!name || !email) return showError("Please fill out both fields");

  showLoading();
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const newUser = await res.json();
    users.push(newUser);
    displayUsers(users);
    userForm.reset();
    showError("✅ User created (fake API success)");
  } catch (err) {
    showError("Error creating user");
  } finally {
    hideLoading();
  }
});

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("newPostTitle").value.trim();
  const body = document.getElementById("newPostBody").value.trim();
  if (!title || !body) return showError("Please fill out both fields");

  showLoading();
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUserId, title, body }),
    });
    const newPost = await res.json();
    posts.unshift(newPost);
    displayPosts(posts);
    postForm.reset();
    showError("✅ Post created (fake API success)");
  } catch (err) {
    showError("Error creating post");
  } finally {
    hideLoading();
  }
});

loadUsers();
