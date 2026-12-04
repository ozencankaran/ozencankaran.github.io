/* ========== LW11: Contact form ========== */

const form = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");
const clearBtn = document.getElementById("clearBtn");
const formResult = document.getElementById("formResult");

const fields = ["firstName", "lastName", "email", "phone", "address", "q1", "q2", "q3"];

// LW11 Comp. 1: returns the error text of a field, or "" if the field is correct
function getError(id) {
  const value = document.getElementById(id).value.trim();

  if (value === "") {
    return "This field is required";
  }
  if ((id === "firstName" || id === "lastName") && !/^[a-zA-ZąčęėįšųūžĄČĘĖĮŠŲŪŽ]+$/.test(value)) {
    return "Only letters are allowed";
  }
  if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Invalid email address";
  }
  if (id === "phone" && !/^\+370 6\d{2} \d{5}$/.test(value)) {
    return "Format: +370 6xx xxxxx";
  }
  if ((id === "q1" || id === "q2" || id === "q3") && (value < 1 || value > 10)) {
    return "The value must be from 1 to 10";
  }
  return "";
}

// LW11 Comp. 1f: shows the error below the field and a red border
function showError(id) {
  const error = getError(id);
  document.getElementById(id + "Error").textContent = error;
  document.getElementById(id).style.borderColor = error === "" ? "" : "red";
}

// LW11 Mand. 6 + Comp. 1e: the button is active only when all fields are correct
function updateButton() {
  let allCorrect = true;
  fields.forEach(function (id) {
    if (getError(id) !== "") {
      allCorrect = false;
    }
  });
  submitBtn.disabled = !allCorrect;
}

// LW11 Comp. 2: phone formatting +370 6xx xxxxx
function formatPhone() {
  const phone = document.getElementById("phone");
  let digits = phone.value.replace(/\D/g, "");   // keep only digits

  if (digits.startsWith("370")) {
    digits = digits.slice(3);                     // remove 370, it is added again below
  }
  digits = digits.slice(0, 8);                    // maximum 8 digits after +370

  if (digits === "") {
    phone.value = "";
  } else if (digits.length <= 3) {
    phone.value = "+370 " + digits;
  } else {
    phone.value = "+370 " + digits.slice(0, 3) + " " + digits.slice(3);
  }
}

// Runs every time the user types in any field
form.addEventListener("input", function (event) {
  if (event.target.id === "phone") {
    formatPhone();
  }
  showError(event.target.id);
  updateButton();
});

// LW11 Mand. 4 and 5: submit
form.addEventListener("submit", function (event) {
  event.preventDefault();   // the page is not reloaded

  const data = {
    firstName: document.getElementById("firstName").value,
    lastName: document.getElementById("lastName").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
    q1: Number(document.getElementById("q1").value),
    q2: Number(document.getElementById("q2").value),
    q3: Number(document.getElementById("q3").value)
  };

  console.log(data);

  const average = ((data.q1 + data.q2 + data.q3) / 3).toFixed(1);

  formResult.innerHTML =
    "First name: " + data.firstName + "<br>" +
    "Last name: " + data.lastName + "<br>" +
    "Email: " + data.email + "<br>" +
    "Phone number: " + data.phone + "<br>" +
    "Address: " + data.address + "<br>" +
    "Question 1: " + data.q1 + "<br>" +
    "Question 2: " + data.q2 + "<br>" +
    "Question 3: " + data.q3 + "<br>" +
    "<strong>" + data.firstName + " " + data.lastName + ": " + average + "</strong>";
});

// LW11 Comp. 3: clear button
clearBtn.addEventListener("click", function () {
  form.reset();
  formResult.innerHTML = "";
  fields.forEach(function (id) {
    document.getElementById(id + "Error").textContent = "";
    document.getElementById(id).style.borderColor = "";
  });
  submitBtn.disabled = true;
});


/* ========== LW12: Skill progress module ========== */

// LW12 Mand. 1: the skills from LW10
const defaultSkills = [
  { name: "Machine Learning", status: "Planned", xp: 80 },
  { name: "Deep Learning", status: "Planned", xp: 75 },
  { name: "C++ Programming", status: "In Progress", xp: 55 },
  { name: "HTML & CSS", status: "In Progress", xp: 40 },
  { name: "Python Basics", status: "Completed", xp: 70 },
  { name: "MATLAB", status: "Completed", xp: 60 },
  { name: "Git & GitHub", status: "Completed", xp: 45 }
];

// LW12 Comp. 1b, 1c: saved skills from Local Storage, or the default skills
let skills = JSON.parse(localStorage.getItem("skills")) || defaultSkills;

// Which column belongs to which status
const columns = {
  "Planned": "planned",
  "In Progress": "in-progress",
  "Completed": "completed"
};

// Function 1 (LW12 Mand. 1d, 1e, 2a): creates the skill cards
function renderSkills() {
  document.getElementById("planned").innerHTML = "";
  document.getElementById("in-progress").innerHTML = "";
  document.getElementById("completed").innerHTML = "";

  skills.forEach(function (skill, index) {
    const card = document.createElement("div");
    card.className = "skill-card";
    card.innerHTML =
      "<h4>" + skill.name + "</h4>" +
      "<span>" + skill.xp + " XP</span>" +
      "<select onchange='changeStatus(" + index + ", this.value)'>" +
      "<option>Planned</option>" +
      "<option>In Progress</option>" +
      "<option>Completed</option>" +
      "</select>";
    card.querySelector("select").value = skill.status;

    document.getElementById(columns[skill.status]).appendChild(card);
  });
}

// Function 2 (LW12 Mand. 2b, 2c, 2d): changes the status of one skill
function changeStatus(index, newStatus) {
  skills[index].status = newStatus;
  localStorage.setItem("skills", JSON.stringify(skills));   // LW12 Comp. 1a
  updateModule();
}

// Function 3 (LW12 Mand. 3, 4): total XP, level, rank and progress bar
function updateProgress() {
  let totalXp = 0;
  skills.forEach(function (skill) {
    if (skill.status === "Completed") {
      totalXp = totalXp + skill.xp;
    }
  });

  let level, rank, min, max;
  if (totalXp < 50) {
    level = 1; rank = "Beginner"; min = 0; max = 50;
  } else if (totalXp < 150) {
    level = 2; rank = "Trainee"; min = 50; max = 150;
  } else if (totalXp < 300) {
    level = 3; rank = "Specialist"; min = 150; max = 300;
  } else {
    level = 4; rank = "Professional"; min = 300; max = 300;
  }

  let percent = 100;   // Level 4 shows maximum progress
  if (level < 4) {
    percent = Math.round((totalXp - min) / (max - min) * 100);
  }

  document.getElementById("totalXp").textContent = totalXp + " XP";
  document.getElementById("level").textContent = level;
  document.getElementById("rank").textContent = rank;
  document.getElementById("progressBar").style.width = percent + "%";

  if (level < 4) {
    document.getElementById("progressText").textContent = "Progress to Level " + (level + 1);
    document.getElementById("progressXp").textContent = totalXp + " / " + max + " XP";
  } else {
    document.getElementById("progressText").textContent = "Maximum level reached";
    document.getElementById("progressXp").textContent = totalXp + " XP";
  }
}

// Function 4 (LW12 Mand. 5): statistics
function updateStats() {
  let completed = 0;
  skills.forEach(function (skill) {
    if (skill.status === "Completed") {
      completed = completed + 1;
    }
  });

  document.getElementById("totalSkills").textContent = skills.length;
  document.getElementById("completedSkills").textContent = completed;
  document.getElementById("completedPercent").textContent = Math.round(completed / skills.length * 100) + "%";
}

// Function 5 (LW12 Mand. 7): updates the whole module
function updateModule() {
  renderSkills();
  updateProgress();
  updateStats();
}

updateModule();
