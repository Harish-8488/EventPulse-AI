
/* =====================================================
   EVENTPULSE AI - PROFESSIONAL OVERVIEW ENHANCEMENT
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const main =
        document.querySelector(".main-content") ||
        document.querySelector("main") ||
        document.body;

    if (document.getElementById("eventPulseOverview")) return;

    const style = document.createElement("style");
    style.textContent = `
    #eventPulseOverview {
        margin: 25px 0 35px;
        color: var(--text, #edf4ff);
    }

    #eventPulseOverview .overview-hero {
        position: relative;
        overflow: hidden;
        padding: 34px;
        border-radius: 18px;
        background: linear-gradient(120deg,#102c50,#123d68,#087c91);
        border: 1px solid #28618b;
    }

    #eventPulseOverview .overview-hero h1 {
        font-size: clamp(27px,4vw,40px);
        margin: 12px 0;
        line-height: 1.2;
    }

    #eventPulseOverview .overview-hero p {
        color: #d0e5f5;
        max-width: 620px;
        line-height: 1.7;
    }

    #eventPulseOverview .overview-tag {
        display: inline-block;
        padding: 7px 12px;
        margin: 4px 5px 4px 0;
        border: 1px solid #ffffff45;
        border-radius: 30px;
        color: white;
        font-size: 12px;
    }

    #eventPulseOverview .overview-stat-grid {
        display: grid;
        grid-template-columns: repeat(4,minmax(0,1fr));
        gap: 14px;
        margin-top: 20px;
    }

    #eventPulseOverview .overview-stat {
        padding: 20px;
        background: var(--panel,#101d30);
        border: 1px solid var(--border,#20334d);
        border-radius: 13px;
    }

    #eventPulseOverview .overview-stat strong {
        display: block;
        font-size: 27px;
        margin-bottom: 7px;
        color: var(--cyan,#35d6e8);
    }

    #eventPulseOverview .overview-stat span {
        font-size: 12px;
        color: var(--muted,#91a2ba);
    }

    #eventPulseOverview .overview-lower {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
        margin-top: 20px;
    }

    #eventPulseOverview .overview-panel {
        padding: 21px;
        border: 1px solid var(--border,#20334d);
        border-radius: 13px;
        background: var(--panel,#101d30);
    }

    #eventPulseOverview .overview-panel h3 {
        margin: 0 0 15px;
        font-size: 16px;
    }

    #eventPulseOverview .overview-status {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding: 11px 0;
        border-bottom: 1px solid var(--border,#20334d);
        font-size: 13px;
    }

    #eventPulseOverview .overview-status:last-child {
        border-bottom: none;
    }

    #eventPulseOverview .status-value {
        color: #28c994;
        font-weight: 700;
    }

    #eventPulseOverview .overview-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 9px;
        margin-top: 17px;
    }

    #eventPulseOverview .overview-actions button {
        border: 1px solid #3274a4;
        color: #dff6ff;
        background: #142d4a;
        padding: 10px 14px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 12px;
    }

    #eventPulseOverview .overview-actions button:hover {
        background: #1b4770;
    }

    @media(max-width:850px) {
        #eventPulseOverview .overview-stat-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }
    }

    @media(max-width:600px) {
        #eventPulseOverview .overview-hero {
            padding: 22px;
        }
        #eventPulseOverview .overview-lower {
            grid-template-columns: 1fr;
        }
    }
    `;

    document.head.appendChild(style);

    const overview = document.createElement("section");
    overview.id = "eventPulseOverview";

    overview.innerHTML = `
        <div class="overview-hero">
            <span class="overview-tag">AI POWERED PLATFORM</span>
            <span class="overview-tag">RANDOM FOREST MODEL</span>

            <h1>Predict. Analyze. Plan.</h1>

            <p>
                An intelligent event crowd prediction platform that
                helps organizers estimate crowd levels, understand
                prediction confidence, compare event scenarios and
                make better event-planning decisions.
            </p>

            <div class="overview-actions">
                <button type="button" data-target="predictionForm">
                    Start Crowd Prediction
                </button>
                <button type="button" data-target="scenarioComparison">
                    Compare Scenarios
                </button>
            </div>
        </div>

        <div class="overview-stat-grid">
            <div class="overview-stat">
                <strong>97%</strong>
                <span>Model Test Accuracy</span>
            </div>

            <div class="overview-stat">
                <strong>7</strong>
                <span>Event Input Features</span>
            </div>

            <div class="overview-stat">
                <strong>3</strong>
                <span>Crowd Categories</span>
            </div>

            <div class="overview-stat">
                <strong id="overviewPredictionCount">0</strong>
                <span>Total Saved Predictions</span>
            </div>
        </div>

        <div class="overview-lower">
            <div class="overview-panel">
                <h3>System Status</h3>

                <div class="overview-status">
                    <span>Machine Learning Model</span>
                    <span class="status-value">Trained</span>
                </div>

                <div class="overview-status">
                    <span>Backend API</span>
                    <span class="status-value" id="overviewApiStatus">
                        Checking...
                    </span>
                </div>

                <div class="overview-status">
                    <span>Prediction Engine</span>
                    <span class="status-value">Integrated</span>
                </div>

                <div class="overview-status">
                    <span>Scenario Comparison</span>
                    <span class="status-value">Available</span>
                </div>
            </div>

            <div class="overview-panel">
                <h3>Platform Capabilities</h3>

                <div class="overview-status">
                    <span>Crowd Level Prediction</span>
                    <span class="status-value">Available</span>
                </div>

                <div class="overview-status">
                    <span>Prediction Analytics</span>
                    <span class="status-value">Available</span>
                </div>

                <div class="overview-status">
                    <span>Model Intelligence</span>
                    <span class="status-value">Available</span>
                </div>

                <div class="overview-status">
                    <span>PDF & CSV Reports</span>
                    <span class="status-value">Available</span>
                </div>
            </div>
        </div>
    `;

    // Insert at the beginning without replacing existing content.
    main.prepend(overview);

    // Update saved prediction count.
    function updatePredictionCount() {
        try {
            const history = JSON.parse(
                localStorage.getItem("eventPulseHistory") || "[]"
            );

            document.getElementById(
                "overviewPredictionCount"
            ).textContent = Array.isArray(history) ? history.length : 0;
        } catch {
            document.getElementById(
                "overviewPredictionCount"
            ).textContent = "0";
        }
    }

    updatePredictionCount();

    // Check actual API connection.
    async function checkBackend() {
        const status = document.getElementById("overviewApiStatus");

        try {
            const response = await fetch("http://127.0.0.1:8000/");
            if (!response.ok) throw new Error("API unavailable");

            status.textContent = "Connected";
            status.style.color = "#28c994";
        } catch {
            status.textContent = "Offline";
            status.style.color = "#fb7185";
        }
    }

    checkBackend();
    setInterval(checkBackend, 15000);

    // Quick navigation.
    overview.querySelectorAll("[data-target]").forEach(button => {
        button.addEventListener("click", () => {
            const target = document.getElementById(
                button.dataset.target
            );

            if (target) {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            } else {
                alert("Please open the relevant project section from the sidebar.");
            }
        });
    });

    // Keep count refreshed after predictions.
    window.addEventListener("storage", updatePredictionCount);
});
