
/*
  Program Name: homework4.js
  Author: Tameka Boston
  Date Created: 2026-12-04
  Date Last Edited: 2026-12-04
  Version: 1.0
  Description: JavaScript validation, Fetch API, cookies,
  local storage and time-based events for patient registration
*/

// Display the current date and update the time every second
const dateTarget = document.getElementById("today");

function updateDateTime() {
  if (dateTarget) {
    const d = new Date();
    const n = d.getDate();

    const days = ["Sunday", "Monday", "Tuesday", "Wednesday",
                  "Thursday", "Friday", "Saturday"];

    const mons = ["Jan", "Feb", "March", "April", "May", "June",
                  "July", "Aug", "Sept", "Oct", "Nov", "Dec"];

    const suffix = (n % 10 === 1 && n !== 11) ? "st" :
                   (n % 10 === 2 && n !== 12) ? "nd" :
                   (n % 10 === 3 && n !== 13) ? "rd" : "th";

    dateTarget.textContent = days[d.getDay()] + ", " +
      mons[d.getMonth()] + " " + n + suffix + ", " +
      d.getFullYear() + " | " + d.toLocaleTimeString();
  }
}

// Start the clock and refresh the displayed time every second
updateDateTime();
setInterval(updateDateTime, 1000);

// Retrieve the welcome message from an external file using Fetch API
const welcomeMessage = document.getElementById("welcomeMessage");

if (welcomeMessage) {
  fetch("welcome.txt")
    .then(function(response) {
      if (!response.ok) {
        throw new Error("Unable to retrieve welcome message.");
      }

      return response.text();
    })
    .then(function(data) {
      welcomeMessage.textContent = data;
    })
    .catch(function() {
      welcomeMessage.textContent = "Welcome to Sugarland Medical.";
    });
}

// Access the patient registration form
const f = document.getElementById("patientForm");

if (f) {
  const names = [
    "fname", "mi", "lname", "dob", "ssn", "addr1", "addr2",
    "city", "state", "zip", "email", "phone", "symptoms",
    "gender", "medication", "cancer", "health", "salary",
    "userid", "pw1", "pw2"
  ];

  const submitButton = document.getElementById("submitButton");
  let approved = false;

  // Access the Remember Me and new-user controls
  const rememberMe = document.getElementById("rememberMe");
  const welcomeUser = document.getElementById("welcomeUser");
  const newUserBox = document.getElementById("newUserBox");
  const newUser = document.getElementById("newUser");
  const newUserLabel = document.getElementById("newUserLabel");

  // Identify fields eligible for local storage
  // Sensitive identification, contact, medical and password data are excluded
  const storageFields = [
    "mi", "lname", "city", "state", "zip", "userid"
  ];

  let returningName = "";
  let confirmedUser = true;

  // Retrieve a form field by its name
  function field(name) {
    return f.elements.namedItem(name);
  }

  // Retrieve and trim a field's entered value
  function value(name) {
    return field(name).value.trim();
  }

  // Display or remove an error message
  function error(name, message) {
    document.getElementById("error-" + name).textContent = message;
    return message === "";
  }

  // Hide Submit whenever form information changes
  function invalidateApproval() {
    approved = false;
    submitButton.hidden = true;
  }

  // Create a first name cookie that expires after 48 hours
  function createNameCookie(firstName) {
    const expiration = new Date();

    expiration.setTime(
      expiration.getTime() + (48 * 60 * 60 * 1000)
    );

    document.cookie =
      "patientFirstName=" + encodeURIComponent(firstName) +
      "; expires=" + expiration.toUTCString() +
      "; path=/; SameSite=Lax";
  }

  // Retrieve the first name from an existing cookie
  function getNameCookie() {
    const cookies = document.cookie.split(";");

    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();

      if (cookie.indexOf("patientFirstName=") === 0) {
        return decodeURIComponent(
          cookie.substring("patientFirstName=".length)
        );
      }
    }

    return "";
  }

  // Expire the first name cookie
  function deleteNameCookie() {
    document.cookie =
      "patientFirstName=; expires=Thu, 01 Jan 1970 00:00:00 GMT;" +
      " path=/; SameSite=Lax";
  }

  // Remove previously saved registration information from local storage
  function deleteLocalData() {
    storageFields.forEach(function(name) {
      localStorage.removeItem("patient_" + name);
    });
  }

  // Display a personalized greeting based on the first name cookie
  function displayGreeting() {
    returningName = getNameCookie();

    if (returningName) {
      welcomeUser.textContent =
        "Welcome back, " + returningName + "!";

      newUserLabel.textContent =
        "Not " + returningName +
        "? Click HERE to start as a NEW USER.";

      newUserBox.hidden = false;
    } else {
      welcomeUser.textContent = "Welcome New User!";
      newUserBox.hidden = true;
    }
  }

  // Save valid registration information when Remember Me is checked
  function saveField(name) {
    if (!rememberMe.checked || !confirmedUser) {
      return;
    }

    if (name === "fname") {
      if (check("fname")) {
        createNameCookie(value("fname"));
      } else {
        deleteNameCookie();
        deleteLocalData();
      }
    }

    if (getNameCookie() && storageFields.includes(name)) {
      if (check(name)) {
        localStorage.setItem(
          "patient_" + name,
          value(name)
        );
      } else {
        localStorage.removeItem("patient_" + name);
      }
    }
  }

  // Restore saved registration information for a confirmed returning user
  function restoreLocalData() {
    storageFields.forEach(function(name) {
      const savedValue =
        localStorage.getItem("patient_" + name);

      if (savedValue !== null) {
        field(name).value = savedValue;
      }
    });
  }

  // Save the current eligible registration information
  function saveRegistrationData() {
    if (rememberMe.checked && confirmedUser) {
      saveField("fname");

      storageFields.forEach(function(name) {
        saveField(name);
      });
    }
  }

  // Remove the previous user's information and restart the form
  function startNewUser() {
    deleteNameCookie();
    deleteLocalData();

    f.reset();

    returningName = "";
    confirmedUser = true;

    newUser.checked = false;
    rememberMe.checked = true;

    displayGreeting();
  }

  // Validate individual fields against their requirements
  function check(name) {
    const v = value(name);
    let msg = "";

    switch (name) {
      case "fname":
      case "lname":
        if (!/^[A-Za-z'-]{1,30}$/.test(v))
          msg = "Required: 1 to 30 letters, apostrophes or dashes only.";
        break;

      case "mi":
        if (v && !/^[A-Za-z]$/.test(v))
          msg = "Use one letter only, or leave blank.";
        break;

      case "dob": {
        const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);

        if (!m) {
          msg = "Enter a date as MM/DD/YYYY.";
        } else {
          const month = Number(m[1]);
          const day = Number(m[2]);
          const year = Number(m[3]);
          const date = new Date(2000, month - 1, day);
          date.setFullYear(year);

          const now = new Date();
          const today = new Date(
            now.getFullYear(), now.getMonth(), now.getDate()
          );

          const oldest = new Date(
            today.getFullYear() - 120,
            today.getMonth(),
            today.getDate()
          );

          if (date.getFullYear() !== year ||
              date.getMonth() !== month - 1 ||
              date.getDate() !== day)
            msg = "That date does not exist.";
          else if (date > today)
            msg = "Date of birth cannot be in the future.";
          else if (date < oldest)
            msg = "Date of birth cannot be more than 120 years ago.";
        }
        break;
      }

      case "ssn":
        if (!/^\d{3}-\d{2}-\d{4}$/.test(v))
          msg = "Enter exactly 9 digits.";
        break;

      case "addr1":
      case "addr2":
        if ((name === "addr1" || v) &&
            (v.length < 2 || v.length > 30 ||
            !/^[A-Za-z0-9 .,'#/-]+$/.test(v)))
          msg = "Use 2 to 30 valid address characters.";
        break;

      case "city":
        if (!/^[A-Za-z .'-]{2,30}$/.test(v))
          msg = "Required: 2 to 30 city characters.";
        break;

      case "state":
        if (!v)
          msg = "Select a state or territory.";
        break;

      case "zip":
        if (!/^\d{5}$/.test(v))
          msg = "Enter exactly 5 digits.";
        break;

      case "email":
        if (!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(v))
          msg = "Enter an email as name@domain.tld.";
        break;

      case "phone":
        if (!/^\d{3}-\d{3}-\d{4}$/.test(v))
          msg = "Enter a phone number as 000-000-0000.";
        break;

      case "symptoms":
        if (v.includes('"'))
          msg = "Double quotes are not allowed.";
        break;

      case "gender":
      case "medication":
      case "cancer":
        if (!f.querySelector('input[name="' + name + '"]:checked'))
          msg = "Select an option.";
        break;

      case "health":
        if (!Number.isInteger(Number(v)) ||
            Number(v) < 1 || Number(v) > 10)
          msg = "Choose a value from 1 to 10.";
        break;

      case "salary":
        if (!Number.isInteger(Number(v)) ||
            Number(v) < 20000 || Number(v) > 200000 ||
            Number(v) % 1000 !== 0)
          msg = "Choose $20,000 to $200,000 in $1,000 steps.";
        break;

      case "userid":
        if (!/^[A-Za-z_][A-Za-z0-9_-]{4,19}$/.test(v))
          msg = "Use 5 to 20 letters, numbers, _ or -; do not start with a number.";
        break;

      case "pw1":
        if (v.length < 8 || v.length > 30 ||
            !/[A-Z]/.test(v) || !/[a-z]/.test(v) ||
            !/\d/.test(v))
          msg = "Use 8 to 30 characters with uppercase, lowercase and a digit.";
        else if (v.toLowerCase() === value("userid").toLowerCase())
          msg = "Password cannot equal your user ID.";
        else if ([value("fname"), value("lname")].some(
          x => x && v.toLowerCase().includes(x.toLowerCase())))
          msg = "Password cannot contain your name.";
        break;

      case "pw2":
        if (!v || v !== field("pw1").value)
          msg = "Passwords must match.";
        break;
    }

    return error(name, msg);
  }

  // Check every form field before enabling submission
  function checkAll() {
    let valid = true;

    names.forEach(name => {
      if (!check(name))
        valid = false;
    });

    return valid;
  }

  // Insert dashes automatically while the SSN is entered
  function formatSSN() {
    const digits = field("ssn").value.replace(/\D/g, "").slice(0, 9);

    field("ssn").value =
      digits.slice(0, 3) +
      (digits.length > 3 ? "-" + digits.slice(3, 5) : "") +
      (digits.length > 5 ? "-" + digits.slice(5) : "");
  }

  // Display the current value of each slider
  function updateRange(name, output) {
    document.getElementById(output).value =
      name === "health"
        ? field(name).value
        : "$" + Number(field(name).value).toLocaleString() + "/year";
  }

  // Validate fields as the user enters information
  f.addEventListener("input", e => {
    const target = e.target;
    if (!target.name) return;

    invalidateApproval();

    if (target.name === "ssn")
      formatSSN();

    if (target.name === "email" || target.name === "userid")
      target.value = target.value.toLowerCase();

    if (target.name === "health")
      updateRange("health", "out");

    if (target.name === "salary")
      updateRange("salary", "salaryout");

    if (names.includes(target.name))
      check(target.name);

    if (target.name === "userid")
      check("pw1");

    if (target.name === "pw1")
      check("pw2");
  });

  // Validate and save dropdowns and other eligible selections
  f.addEventListener("change", e => {
    invalidateApproval();

    if (e.target.name && names.includes(e.target.name)) {
      check(e.target.name);
      saveField(e.target.name);
    }
  });

  // Validate and save eligible fields when the user leaves them
  f.addEventListener("focusout", e => {
    if (e.target.name && names.includes(e.target.name)) {
      check(e.target.name);
      saveField(e.target.name);
    }
  });

  // Validate all fields and save eligible registration information
  document.getElementById("validateButton").addEventListener("click", () => {
    approved = checkAll();
    submitButton.hidden = !approved;

    saveRegistrationData();
  });

  // Prevent invalid submissions and display the confirmation page
  // Do not transmit sensitive registration information through the URL
  f.addEventListener("submit", e => {
    e.preventDefault();

    if (!approved || !checkAll()) {
      invalidateApproval();
    } else {
      saveRegistrationData();

      window.location.href = "thankyou.html";
    }
  });

  // Clear validation messages and restore slider values
  f.addEventListener("reset", () => {
    invalidateApproval();

    document.getElementById("reviewbox").style.display = "none";

    names.forEach(name => error(name, ""));

    setTimeout(() => {
      updateRange("health", "out");
      updateRange("salary", "salaryout");
    }, 0);
  });

  // Add patient information to the review table
  function addRow(label, content) {
    const tr = document.createElement("tr");
    const a = document.createElement("td");
    const b = document.createElement("td");

    a.className = "label";
    a.textContent = label;
    b.textContent = content || "(none)";

    tr.append(a, b);
    document.getElementById("reviewtable").appendChild(tr);
  }

  // Display the entered information without exposing passwords or full SSN
  document.getElementById("reviewButton").addEventListener("click", () => {
    const t = document.getElementById("reviewtable");
    t.textContent = "";

    const ssn = field("ssn").value.replace(/\D/g, "");

    const history = Array.from(
      f.querySelectorAll('input[name="history"]:checked')
    ).map(x => x.value).join(", ");

    [
      ["First Name", value("fname")],
      ["Middle Initial", value("mi")],
      ["Last Name", value("lname")],
      ["Date of Birth", value("dob")],
      ["Social Security", ssn ? "***-**-" + ssn.slice(-4) : ""],
      ["Address Line 1", value("addr1")],
      ["Address Line 2", value("addr2")],
      ["City", value("city")],
      ["State", value("state")],
      ["Zip Code", value("zip")],
      ["Email Address", value("email")],
      ["Phone Number", value("phone")],
      ["Symptoms Described", value("symptoms")],
      ["Symptoms Checked", history],
      ["Gender", value("gender")],
      ["Taking Medications", value("medication")],
      ["Family Cancer History", value("cancer")],
      ["Feeling (1 to 10)", value("health")],
      ["Desired Annual Salary",
        "$" + Number(value("salary")).toLocaleString() + "/year"],
      ["User ID", value("userid")],
      ["Password", "*".repeat(field("pw1").value.length)]
    ].forEach(pair => addRow(pair[0], pair[1]));

    document.getElementById("reviewbox").style.display = "block";
  });

  // Clear the previous user's information when New User is selected
  newUser.addEventListener("change", function() {
    if (newUser.checked) {
      startNewUser();
    }
  });

  // Save or remove remembered information when Remember Me changes
  rememberMe.addEventListener("change", function() {
    if (rememberMe.checked) {
      saveRegistrationData();
    } else {
      deleteNameCookie();
      deleteLocalData();

      displayGreeting();
    }
  });

  // Check for an existing first name cookie when the page loads
  displayGreeting();

  if (returningName) {
    field("fname").value = returningName;

    // Confirm the returning user's identity before restoring saved information
    confirmedUser = window.confirm(
      "Are you " + returningName +
      "? Click OK to restore your saved information " +
      "or Cancel to start as a new user."
    );

    if (confirmedUser) {
      restoreLocalData();
    } else {
      startNewUser();
    }
  } else {
    // Remove remaining local storage data if the cookie has expired
    deleteLocalData();
  }
}

// End of homework4.js
