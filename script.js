
const TARGET = 66795;
const STORAGE_KEY = "my365Savings2027";

// =====================================
// LOAD AND MIGRATE SAVED DATA
// =====================================

function loadSavedEntries() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    if (!Array.isArray(data)) return [];

    const entries = [];
    const used = new Set();

    data.forEach(item => {
      let day;
      let amount;

      // Support old format: [1, 2, 3]
      if (typeof item === "number") {
        day = item;
        amount = item;
      } else if (item && typeof item === "object") {
        day = Number(item.day);
        amount = Number(item.amount);

        // Recover older entries without an amount
        if (!Number.isInteger(amount) &&
            Number.isInteger(day)) {
          amount = day;
        }
      } else {
        return;
      }

      if (
        Number.isInteger(day) &&
        day >= 1 &&
        day <= 365 &&
        Number.isInteger(amount) &&
        amount >= 1 &&
        amount <= 365 &&
        !used.has(amount)
      ) {
        entries.push({ day, amount });
        used.add(amount);
      }
    });

    return entries;

  } catch (error) {
    console.error("Unable to load savings data:", error);
    return [];
  }
}

let savedEntries = loadSavedEntries();

// =====================================
// MONTH NAMES AND CALENDAR
// =====================================

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

const calendar = document.getElementById("calendar");
const monthFilter = document.getElementById("monthFilter");

// Generate all 365 dates
const days = [];

for (let i = 1; i <= 365; i++) {
  const date = new Date(2027, 0, i);

  days.push({
    day: i,
    date: date,
    month: date.getMonth()
  });
}

// =====================================
// AVAILABLE AMOUNTS
// =====================================

function usedAmounts() {
  return savedEntries.map(entry => Number(entry.amount));
}

function getAvailableAmounts() {
  const used = usedAmounts();

  return Array.from(
    { length: 365 },
    (_, index) => index + 1
  ).filter(amount => !used.includes(amount));
}

// =====================================
// MONTH FILTER
// =====================================

function createMonthOptions() {
  monthFilter.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Months";

  monthFilter.appendChild(allOption);

  monthNames.forEach((month, index) => {
    const option = document.createElement("option");

    option.value = index;
    option.textContent = month;

    monthFilter.appendChild(option);
  });
}

// =====================================
// RENDER SAVINGS CALENDAR
// =====================================

function renderCalendar() {
  calendar.innerHTML = "";

  const selectedMonth = monthFilter.value;

  const filteredDays = days.filter(day => {
    return (
      selectedMonth === "all" ||
      day.month === Number(selectedMonth)
    );
  });

  filteredDays.forEach(day => {

    const entries = savedEntries.filter(
      entry => entry.day === day.day
    );

    const card = document.createElement("div");

    card.className = `day-card ${
      entries.length > 0 ? "saved" : ""
    }`;

    const dateText = day.date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short"
    });

    const amounts = entries
      .map(entry => `₹${entry.amount}`)
      .join(", ");

    card.innerHTML = `
      <div class="day-number">
        DAY ${day.day}
      </div>

      <div class="day-date">
        ${dateText}
      </div>

      <div class="day-amount">
        ${amounts || "Not saved"}
      </div>

      <button class="save-button">
        ${entries.length > 0 ? "Add Amount" : "Save Money"}
      </button>

      ${
        entries.length > 0
          ? `<button class="undo-button">Undo Last</button>`
          : ""
      }
    `;

    // Save money button
    card.querySelector(".save-button").onclick = () => {
      addSavings(day.day);
    };

    // Undo button
    const undoButton = card.querySelector(".undo-button");

    if (undoButton) {
      undoButton.onclick = () => {
        undoLast(day.day);
      };
    }

    calendar.appendChild(card);
  });
}

// =====================================
// ADD SAVINGS
// =====================================

function addSavings(dayNumber) {

  const available = getAvailableAmounts();

  if (available.length === 0) {
    alert("Congratulations! All 365 amounts are saved! 🎉");
    return;
  }

  const amount = prompt(
    `Enter your savings amount for Day ${dayNumber}.

Choose any amount between ₹1 and ₹365.

Available amounts: ${available.length}

Example: 365, 100, 25, 150`
  );

  if (amount === null) return;

  const value = Number(amount.trim());

  // Validate amount
  if (
    !Number.isInteger(value) ||
    value < 1 ||
    value > 365
  ) {
    alert("Please enter a valid amount between ₹1 and ₹365.");
    return;
  }

  // Prevent duplicate amounts
  if (usedAmounts().includes(value)) {
    alert(
      `₹${value} has already been saved!

Please select another available amount.`
    );

    return;
  }

  // Store entry
  savedEntries.push({
    day: dayNumber,
    amount: value
  });

  saveData();

  alert(
    `Congratulations! 💜

₹${value} saved successfully for ${
      days[dayNumber - 1].date.toLocaleDateString("en-IN")
    }!`
  );
}

// =====================================
// UNDO LAST SAVING
// =====================================

function undoLast(dayNumber) {

  const entries = savedEntries.filter(
    entry => entry.day === dayNumber
  );

  if (entries.length === 0) return;

  const lastEntry = entries[entries.length - 1];

  const confirmUndo = confirm(
    `Do you want to remove ₹${lastEntry.amount} from this date?`
  );

  if (!confirmUndo) return;

  const index = savedEntries.indexOf(lastEntry);

  savedEntries.splice(index, 1);

  saveData();
}

// =====================================
// SAVE DATA IN BROWSER
// =====================================

function saveData() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(savedEntries)
  );

  updateDashboard();
  renderCalendar();
}

// =====================================
// UPDATE MAIN DASHBOARD
// =====================================

function updateDashboard() {

  const totalSaved = savedEntries.reduce(
    (total, entry) => total + Number(entry.amount),
    0
  );

  const remaining = TARGET - totalSaved;

  // Count unique dates, not individual deposits
  const completedDays = new Set(
    savedEntries.map(entry => entry.day)
  ).size;

  const percentage = (totalSaved / TARGET) * 100;

  document.getElementById("totalSaved").textContent =
    `₹${totalSaved.toLocaleString("en-IN")}`;

  document.getElementById("remaining").textContent =
    `₹${remaining.toLocaleString("en-IN")}`;

  document.getElementById("completedDays").textContent =
    `${completedDays} / 365`;

  document.getElementById("progressPercent").textContent =
    `${percentage.toFixed(1)}%`;

  document.getElementById("progressFill").style.width =
    `${Math.min(percentage, 100)}%`;

  // Progress message
  const message = document.getElementById("progressMessage");

  if (savedEntries.length === 365) {

    message.textContent =
      "Amazing! You completed all 365 savings amounts! 🎉💜";

  } else if (savedEntries.length === 0) {

    message.textContent =
      "Your savings journey starts here! 💜";

  } else {

    message.textContent =
      `You have saved ${savedEntries.length} unique amounts across ${completedDays} dates. Keep going! 💜`;
  }

  updateMonthlySummary();
}

// =====================================
// MONTHLY SAVINGS SUMMARY
// =====================================

function updateMonthlySummary() {

  const summary = document.getElementById("monthlySummary");

  summary.innerHTML = "";

  monthNames.forEach((month, index) => {

    const monthlyEntries = savedEntries.filter(entry => {

      return days[entry.day - 1].month === index;

    });

    const total = monthlyEntries.reduce(
      (sum, entry) => sum + Number(entry.amount),
      0
    );

    const completedDates = new Set(
      monthlyEntries.map(entry => entry.day)
    ).size;

    const monthlyTarget = days
      .filter(day => day.month === index)
      .reduce((sum, day) => sum + day.day, 0);

    const card = document.createElement("div");

    card.className = "month-card";

    card.innerHTML = `
      <h3>${month}</h3>

      <p>
        ₹${total.toLocaleString("en-IN")}
      </p>

      <small>
        ${completedDates} dates completed
      </small>

      <br>

      <small>
        ${monthlyEntries.length} amounts saved
      </small>

      <br>

      <small>
        Monthly target: ₹${monthlyTarget.toLocaleString("en-IN")}
      </small>
    `;

    summary.appendChild(card);
  });
}

// =====================================
// MONTH FILTER EVENT
// =====================================

monthFilter.addEventListener("change", renderCalendar);

// =====================================
// INITIALIZE WEBSITE
// =====================================

createMonthOptions();

renderCalendar();

updateDashboard();

// Save migrated data in the new format
localStorage.setItem(
  STORAGE_KEY,
  JSON.stringify(savedEntries)
);

console.log("365 Savings Journey loaded successfully! 💜");
