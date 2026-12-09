
// ==================================================
// EVENTPULSE AI - FRONTEND APPLICATION
// Professional Event Crowd Prediction Dashboard
// Connected to FastAPI + Random Forest ML Model
// ==================================================

const API_URL = "http://127.0.0.1:8000";

// ==================================================
// 1. HTML ELEMENT REFERENCES
// ==================================================

const form = document.getElementById("predictionForm");
const predictButton = document.getElementById("predictButton");
const formError = document.getElementById("formError");

const emptyResult = document.getElementById("emptyResult");
const predictionResult = document.getElementById("predictionResult");

const crowdLevel = document.getElementById("crowdLevel");
const resultMessage = document.getElementById("resultMessage");
const confidenceBars = document.getElementById("confidenceBars");
const resultTime = document.getElementById("resultTime");

const apiStatus = document.getElementById("apiStatus");

const historyTable = document.getElementById("historyTable");
const clearHistoryButton = document.getElementById("clearHistory");

// ==================================================
// 2. LOAD SAVED PREDICTION HISTORY
// ==================================================

let predictionHistory = [];

try {
    const savedHistory = localStorage.getItem("eventPulseHistory");

    predictionHistory = savedHistory
        ? JSON.parse(savedHistory)
        : [];

    if (!Array.isArray(predictionHistory)) {
        predictionHistory = [];
    }

} catch (error) {

    console.error("Could not load prediction history:", error);

    predictionHistory = [];
}

// ==================================================
// 3. INITIAL RESULT PANEL STATE
// ==================================================

function initializeResultPanel() {

    if (emptyResult) {
        emptyResult.hidden = false;
        emptyResult.style.removeProperty("display");
    }

    if (predictionResult) {
        predictionResult.hidden = true;
        predictionResult.style.display = "none";
    }
}

// ==================================================
// 4. CHECK FASTAPI CONNECTION
// ==================================================

async function checkAPIConnection() {

    try {

        const response = await fetch(`${API_URL}/`);

        if (!response.ok) {
            throw new Error("API is not responding");
        }

        const data = await response.json();

        apiStatus.textContent = "API Online";

        apiStatus.title =
            data.message || "FastAPI backend is running";

        apiStatus.classList.remove("offline");

        return true;

    } catch (error) {

        apiStatus.textContent = "API Offline";

        apiStatus.title =
            "Start your FastAPI backend to enable predictions";

        apiStatus.classList.add("offline");

        console.error("API connection error:", error);

        return false;
    }
}

// ==================================================
// 5. DISPLAY ERROR MESSAGES
// ==================================================

function showError(message) {

    if (!formError) return;

    formError.textContent = message;

    formError.style.display = "block";
}

function hideError() {

    if (!formError) return;

    formError.textContent = "";

    formError.style.display = "none";
}

// ==================================================
// 6. GET EVENT DETAILS FROM FORM
// ==================================================

function getEventDetails() {

    return {

        event_type:
            document.getElementById("event_type").value,

        location_type:
            document.getElementById("location_type").value,

        day:
            document.getElementById("day").value,

        weather:
            document.getElementById("weather").value,

        expected_visitors:
            Number(
                document.getElementById("expected_visitors").value
            ),

        event_duration:
            Number(
                document.getElementById("event_duration").value
            ),

        ticket_status:
            document.getElementById("ticket_status").value
    };
}

// ==================================================
// 7. VALIDATE EVENT INFORMATION
// ==================================================

function validateEvent(event) {

    const requiredFields = [
        "event_type",
        "location_type",
        "day",
        "weather",
        "ticket_status"
    ];

    for (const field of requiredFields) {

        if (!event[field]) {

            return "Please complete all event details.";
        }
    }

    if (
        !Number.isInteger(event.expected_visitors) ||
        event.expected_visitors < 100 ||
        event.expected_visitors > 5000
    ) {

        return "Expected visitors must be between 100 and 5000.";
    }

    if (
        !Number.isInteger(event.event_duration) ||
        event.event_duration < 1 ||
        event.event_duration > 12
    ) {

        return "Event duration must be between 1 and 12 hours.";
    }

    return null;
}

// ==================================================
// 8. SEND EVENT DATA TO FASTAPI
// ==================================================

async function getPrediction(event) {

    const response = await fetch(`${API_URL}/predict`, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(event)
    });

    const data = await response.json();

    if (!response.ok) {

        const detail = data.detail;

        if (Array.isArray(detail)) {

            throw new Error(
                detail.map(item => item.msg).join(", ")
            );
        }

        throw new Error(
            typeof detail === "string"
                ? detail
                : "Prediction request failed."
        );
    }

    return data;
}

// ==================================================
// 9. DISPLAY CROWD PREDICTION RESULT
// ==================================================

function displayPrediction(data) {

    const level = String(
        data.predicted_crowd_level
    ).toUpperCase();

    const validLevels = [
        "LOW",
        "MEDIUM",
        "HIGH"
    ];

    if (!validLevels.includes(level)) {

        throw new Error(
            "The API returned an unexpected crowd level."
        );
    }

    // ----------------------------------------------
    // FIX: HIDE WAITING MESSAGE AFTER PREDICTION
    // ----------------------------------------------

    if (emptyResult) {

        emptyResult.hidden = true;

        emptyResult.style.display = "none";
    }

    // ----------------------------------------------
    // SHOW ACTUAL PREDICTION PANEL
    // ----------------------------------------------

    if (predictionResult) {

        predictionResult.hidden = false;

        predictionResult.style.removeProperty("display");
    }

    // ----------------------------------------------
    // DISPLAY PREDICTED CROWD LEVEL
    // ----------------------------------------------

    crowdLevel.textContent = level;

    crowdLevel.className = "crowd-level";

    if (level === "MEDIUM") {

        crowdLevel.classList.add("medium");

    } else if (level === "LOW") {

        crowdLevel.classList.add("low");
    }

    resultMessage.textContent =
        data.message || `Predicted crowd level: ${level}`;

    // ----------------------------------------------
    // DISPLAY CONFIDENCE DISTRIBUTION
    // ----------------------------------------------

    confidenceBars.innerHTML = "";

    const colors = {

        HIGH: "progress-high",

        MEDIUM: "progress-medium",

        LOW: "progress-low"
    };

    const order = [
        "HIGH",
        "MEDIUM",
        "LOW"
    ];

    order.forEach(label => {

        const rawValue = Number(
            data.confidence?.[label] ?? 0
        );

        if (!Number.isFinite(rawValue)) {

            throw new Error(
                "Invalid confidence value received from API."
            );
        }

        const value = Math.min(
            100,
            Math.max(0, rawValue)
        );

        // Confidence row
        const row = document.createElement("div");

        row.className = "confidence-row";

        // Label and percentage
        const info = document.createElement("div");

        info.className = "confidence-info";

        const name = document.createElement("span");

        name.textContent = label;

        const percentage = document.createElement("strong");

        percentage.textContent =
            `${value.toFixed(2)}%`;

        info.append(name, percentage);

        // Progress bar
        const track = document.createElement("div");

        track.className = "progress-track";

        const fill = document.createElement("div");

        fill.className =
            `progress-fill ${colors[label]}`;

        fill.style.width = `${value}%`;

        track.appendChild(fill);

        row.append(info, track);

        confidenceBars.appendChild(row);
    });

    // ----------------------------------------------
    // DISPLAY PREDICTION TIME
    // ----------------------------------------------

    resultTime.textContent =
        new Date().toLocaleTimeString();

    // ----------------------------------------------
    // SCROLL TO RESULT PANEL
    // ----------------------------------------------

    const resultPanel =
        document.getElementById("resultPanel");

    if (resultPanel) {

        resultPanel.scrollIntoView({

            behavior: "smooth",

            block: "nearest"
        });
    }
}

// ==================================================
// 10. SAVE PREDICTION HISTORY
// ==================================================

function savePrediction(event, result) {

    const record = {

        event_type: event.event_type,

        expected_visitors: event.expected_visitors,

        ticket_status: event.ticket_status,

        crowd_level:
            String(result.predicted_crowd_level).toUpperCase(),

        date: new Date().toLocaleString()
    };

    // Add newest prediction first
    predictionHistory.unshift(record);

    // Keep latest 100 predictions
    predictionHistory =
        predictionHistory.slice(0, 100);

    try {

        localStorage.setItem(
            "eventPulseHistory",
            JSON.stringify(predictionHistory)
        );

    } catch (error) {

        console.error(
            "Could not save prediction history:",
            error
        );
    }

    updateDashboard();
}

// ==================================================
// 11. UPDATE PREDICTION HISTORY TABLE
// ==================================================

function updateHistoryTable() {

    historyTable.innerHTML = "";

    if (predictionHistory.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.className = "empty-history";

        cell.textContent =
            "No predictions yet. Your results will appear here.";

        row.appendChild(cell);

        historyTable.appendChild(row);

        return;
    }

    predictionHistory.forEach(record => {

        const row = document.createElement("tr");

        // Event information
        const values = [

            record.event_type || "—",

            Number(
                record.expected_visitors || 0
            ).toLocaleString(),

            record.ticket_status || "—"
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        // Crowd prediction badge
        const resultCell =
            document.createElement("td");

        const badge =
            document.createElement("span");

        const level =
            String(record.crowd_level || "LOW").toLowerCase();

        badge.className =
            `history-badge history-${level}`;

        badge.textContent =
            level.toUpperCase();

        resultCell.appendChild(badge);

        row.appendChild(resultCell);

        // Prediction time
        const timeCell =
            document.createElement("td");

        timeCell.textContent =
            record.date || "—";

        row.appendChild(timeCell);

        historyTable.appendChild(row);
    });
}

// ==================================================
// 12. UPDATE PREDICTION ANALYTICS
// ==================================================

function updateAnalytics() {

    const total = predictionHistory.length;

    const counts = {

        HIGH: 0,

        MEDIUM: 0,

        LOW: 0
    };

    predictionHistory.forEach(record => {

        const level =
            String(record.crowd_level || "").toUpperCase();

        if (
            Object.prototype.hasOwnProperty.call(
                counts,
                level
            )
        ) {

            counts[level]++;
        }
    });

    // Update dashboard statistics
    document.getElementById(
        "totalPredictions"
    ).textContent = total;

    document.getElementById(
        "analyticsTotal"
    ).textContent = total;

    document.getElementById(
        "highTotal"
    ).textContent = counts.HIGH;

    document.getElementById(
        "mediumTotal"
    ).textContent = counts.MEDIUM;

    document.getElementById(
        "lowTotal"
    ).textContent = counts.LOW;

    // Update distribution chart
    const chart =
        document.getElementById("distributionChart");

    chart.innerHTML = "";

    if (total === 0) {

        const empty =
            document.createElement("p");

        empty.className = "empty-analytics";

        empty.textContent =
            "Make predictions to see crowd distribution.";

        chart.appendChild(empty);

        return;
    }

    const levels = [

        {
            name: "HIGH",
            color: "progress-high"
        },

        {
            name: "MEDIUM",
            color: "progress-medium"
        },

        {
            name: "LOW",
            color: "progress-low"
        }
    ];

    levels.forEach(level => {

        const percentage =
            (counts[level.name] / total) * 100;

        const row =
            document.createElement("div");

        row.className = "distribution-row";

        // Level name
        const label =
            document.createElement("strong");

        label.textContent = level.name;

        // Bar
        const track =
            document.createElement("div");

        track.className = "progress-track";

        const fill =
            document.createElement("div");

        fill.className =
            `progress-fill ${level.color}`;

        fill.style.width =
            `${percentage}%`;

        track.appendChild(fill);

        // Prediction count
        const count =
            document.createElement("span");

        count.textContent =
            counts[level.name];

        row.append(label, track, count);

        chart.appendChild(row);
    });
}

// ==================================================
// 13. REFRESH DASHBOARD
// ==================================================

function updateDashboard() {

    updateHistoryTable();

    updateAnalytics();
}

// ==================================================
// 14. HANDLE PREDICTION FORM SUBMISSION
// ==================================================

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    hideError();

    const eventDetails =
        getEventDetails();

    // Validate form
    const validationError =
        validateEvent(eventDetails);

    if (validationError) {

        showError(validationError);

        return;
    }

    // Disable button during prediction
    predictButton.disabled = true;

    predictButton.textContent =
        "Analysing event...";

    try {

        // Send event details to FastAPI
        const result =
            await getPrediction(eventDetails);

        // Display prediction
        displayPrediction(result);

        // Save prediction in history
        savePrediction(eventDetails, result);

    } catch (error) {

        console.error(
            "Prediction error:",
            error
        );

        showError(
            error.message ||
            "Unable to connect to the prediction service."
        );

    } finally {

        // Enable button again
        predictButton.disabled = false;

        predictButton.innerHTML =
            '<span>✦</span> Analyse Crowd Level <span class="button-arrow">→</span>';
    }
});

// ==================================================
// 15. CLEAR PREDICTION HISTORY
// ==================================================

clearHistoryButton.addEventListener("click", function() {

    if (predictionHistory.length === 0) {

        return;
    }

    const confirmed = confirm(

        "Are you sure you want to clear all prediction history?"
    );

    if (!confirmed) {

        return;
    }

    predictionHistory = [];

    try {

        localStorage.removeItem(
            "eventPulseHistory"
        );

    } catch (error) {

        console.error(
            "Could not clear saved history:",
            error
        );
    }

    updateDashboard();
});

// ==================================================
// 16. SIDEBAR NAVIGATION
// ==================================================

const navigationLinks =
    document.querySelectorAll(".nav-link");

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {

            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});

// ==================================================
// 17. INITIALIZE EVENTPULSE AI
// ==================================================

initializeResultPanel();

updateDashboard();

checkAPIConnection();

// Check API connection every 15 seconds
setInterval(checkAPIConnection, 15000);

console.log(
    "EventPulse AI frontend initialized successfully."
);
