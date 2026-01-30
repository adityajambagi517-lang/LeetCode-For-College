console.log("✅ script.js loaded");

const API = "http://localhost:5000";

// GET ELEMENTS
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const registerMsg = document.getElementById("registerMsg");

const usersList = document.getElementById("usersList");

const progressEmail = document.getElementById("progressEmail");
const progressResult = document.getElementById("progressResult");

const problemsList = document.getElementById("problemsList");

const subEmail = document.getElementById("subEmail");
const subProblem = document.getElementById("subProblem");
const subLang = document.getElementById("subLang");
const subStatus = document.getElementById("subStatus");
const submitMsg = document.getElementById("submitMsg");


// REGISTER USER
function registerUser() {
  alert("Register button clicked"); // DEBUG CONFIRMATION

  fetch(API + "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: nameInput.value,
      email: emailInput.value,
      password: passwordInput.value
    })
  })
  .then(res => res.text())
  .then(data => {
    registerMsg.innerText = data;
    nameInput.value = "";
    emailInput.value = "";
    passwordInput.value = "";
  })
  .catch(err => console.error(err));
}

// LOAD USERS
function loadUsers() {
  fetch(API + "/api/auth/users")
    .then(res => res.json())
    .then(users => {
      usersList.innerHTML = "";
      users.forEach(u => {
        usersList.innerHTML += `
          <li>${u.name} | ${u.email} | Solved: ${u.solvedCount}</li>
        `;
      });
    })
    .catch(err => console.error(err));
}

// SOLVE PROBLEM
function solveProblem() {
  fetch(API + "/api/auth/solve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: progressEmail.value })
  })
  .then(res => res.text())
  .then(data => progressResult.innerText = data)
  .catch(err => console.error(err));
}

// CHECK REFUND
function checkRefund() {
  fetch(API + "/api/auth/refund/" + progressEmail.value)
    .then(res => res.json())
    .then(data => {
      progressResult.innerText = JSON.stringify(data, null, 2);
    })
    .catch(err => console.error(err));
}

// CHECK PLACEMENT
function checkPlacement() {
  fetch(API + "/api/auth/placement/" + progressEmail.value)
    .then(res => res.json())
    .then(data => {
      progressResult.innerText = JSON.stringify(data, null, 2);
    })
    .catch(err => console.error(err));
}

// LOAD PROBLEMS
function loadProblems() {
  fetch(API + "/api/problems")
    .then(res => res.json())
    .then(problems => {
      problemsList.innerHTML = "";
      problems.forEach(p => {
        problemsList.innerHTML += `
          <li>${p.title} | ${p.difficulty} | ${p.language}</li>
        `;
      });
    })
    .catch(err => console.error(err));
}

// SUBMIT SOLUTION
function submitSolution() {
  fetch(API + "/api/submissions/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: subEmail.value,
      problemTitle: subProblem.value,
      language: subLang.value,
      status: subStatus.value
    })
  })
  .then(res => res.text())
  .then(data => {
    submitMsg.innerText = data;
    subEmail.value = "";
    subProblem.value = "";
    subLang.value = "";
  })
  .catch(err => console.error(err));
}
