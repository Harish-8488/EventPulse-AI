
/* ==========================================
   EVENTPULSE AI
   1. Prediction History CSV Export
   2. Smart Event Planning Recommendations
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* ======================================
       PART 1: CSV HISTORY EXPORT
    ====================================== */

    const exportButton = document.getElementById("exportHistory");
    const STORAGE_KEY = "eventPulseHistory";

    function getPredictionHistory() {
        try {
            const savedHistory = localStorage.getItem(STORAGE_KEY);

            if (!savedHistory) return [];

            const parsedHistory = JSON.parse(savedHistory);

            return Array.isArray(parsedHistory) ? parsedHistory : [];

        } catch (error) {
            console.error("Could not read prediction history:", error);
            return [];
        }
    }

    function escapeCSV(value) {
        const safeValue = String(value ?? "");
        return `"${safeValue.replace(/"/g, '""')}"`;
    }

    function downloadCSV() {

        const history = getPredictionHistory();

        if (history.length === 0) {
            alert("No prediction history is available to download. Generate a prediction first.");
            return;
        }

        const headers = [
            "Event Type",
            "Expected Visitors",
            "Ticket Status",
            "Predicted Crowd Level",
            "Prediction Date and Time"
        ];

        const rows = history.map(function (record) {
            return [
                record.event_type ?? "",
                record.expected_visitors ?? "",
                record.ticket_status ?? "",
                record.crowd_level ?? record.predicted_crowd_level ?? "",
                record.date ?? record.time ?? ""
            ];
        });

        const csvRows = [
            headers.map(escapeCSV).join(","),
            ...rows.map(row => row.map(escapeCSV).join(","))
        ];

        const csvContent = "\uFEFF" + csvRows.join("\r\n");

        const blob = new Blob(
            [csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const downloadURL = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");

        const today = new Date().toISOString().slice(0, 10);

        downloadLink.href = downloadURL;
        downloadLink.download =
            `EventPulse_Prediction_History_${today}.csv`;

        document.body.appendChild(downloadLink);
        downloadLink.click();

        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadURL);
    }

    if (exportButton) {
        exportButton.addEventListener("click", downloadCSV);
    }


    /* ======================================
       PART 2: SMART EVENT PLANNING GUIDANCE
    ====================================== */

    const predictionResult =
        document.getElementById("predictionResult");

    const crowdLevelElement =
        document.getElementById("crowdLevel");

    const confidenceBars =
        document.getElementById("confidenceBars");

    if (!predictionResult || !crowdLevelElement) {
        console.warn("Prediction result elements were not found.");
        return;
    }

    /* Add styling for the recommendations panel */

    const recommendationStyles = document.createElement("style");

    recommendationStyles.textContent = `
        .ep-recommendations {
            margin-top: 24px;
            padding: 20px;
            border: 1px solid rgba(66, 153, 225, 0.28);
            border-radius: 15px;
            background: linear-gradient(
                135deg,
                rgba(14, 40, 75, 0.85),
                rgba(8, 23, 45, 0.95)
            );
            animation: epFadeIn 0.4s ease;
        }

        .ep-rec-heading {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 8px;
        }

        .ep-rec-title {
            color: #eaf5ff;
            font-size: 15px;
            font-weight: 700;
            margin: 0;
        }

        .ep-rec-label {
            color: #57d9ff;
            font-size: 9px;
            font-weight: 800;
            letter-spacing: 1px;
        }

        .ep-rec-description {
            color: #9eb3cc;
            font-size: 12px;
            line-height: 1.6;
            margin: 8px 0 17px;
        }

        .ep-rec-list {
            display: grid;
            gap: 11px;
            margin: 0;
            padding: 0;
            list-style: none;
        }

        .ep-rec-item {
            display: flex;
            align-items: flex-start;
            gap: 11px;
            color: #dceafa;
            font-size: 12px;
            line-height: 1.6;
        }

        .ep-rec-check {
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 21px;
            height: 21px;
            border-radius: 7px;
            background: rgba(48, 190, 220, 0.13);
            color: #55dfff;
            font-weight: 800;
        }

        .ep-rec-note {
            border-top: 1px solid rgba(130, 170, 210, 0.15);
            margin-top: 17px;
            padding-top: 13px;
            color: #8da5bf;
            font-size: 10px;
            line-height: 1.6;
        }

        @keyframes epFadeIn {
            from {
                opacity: 0;
                transform: translateY(8px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @media (max-width: 600px) {
            .ep-recommendations {
                padding: 15px;
            }
        }
    `;

    document.head.appendChild(recommendationStyles);


    /* Recommendations for each prediction category */

    const planningGuidance = {

        HIGH: {
            title: "High Crowd — Priority Management",
            description:
                "The model predicts a high crowd level. Event organizers should give extra attention to crowd movement and entry management.",

            suggestions: [
                "Arrange separate entry and exit routes wherever the venue permits.",
                "Deploy trained crowd-management staff near entrances and busy areas.",
                "Use queue barriers and clear directional signboards.",
                "Monitor crowd movement and consider controlled or timed entry.",
                "Keep emergency exits and access routes unobstructed."
            ]
        },

        MEDIUM: {
            title: "Medium Crowd — Managed Operations",
            description:
                "The model predicts a medium crowd level. Organized movement and regular monitoring can help maintain a smooth event experience.",

            suggestions: [
                "Position staff at entrances and areas where queues may form.",
                "Display clear signs for entry, exit and important facilities.",
                "Monitor visitor flow throughout the event.",
                "Keep walkways and emergency exits clear.",
                "Be prepared to increase staff support if attendance rises."
            ]
        },

        LOW: {
            title: "Low Crowd — Standard Operations",
            description:
                "The model predicts a low crowd level. Standard event arrangements and regular monitoring should help organizers manage visitors.",

            suggestions: [
                "Maintain normal entry and exit arrangements.",
                "Keep important visitor facilities easy to locate.",
                "Use regular staff monitoring to identify unexpected crowd changes.",
                "Maintain clear walking paths and emergency access.",
                "Adjust staffing based on actual visitor attendance."
            ]
        }
    };


    /* Create the recommendation panel once */

    const recommendationPanel = document.createElement("div");

    recommendationPanel.id = "planningRecommendations";
    recommendationPanel.className = "ep-recommendations";
    recommendationPanel.style.display = "none";

    const footer = predictionResult.querySelector(".result-footer");

    if (confidenceBars && confidenceBars.parentNode) {
        confidenceBars.parentNode.insertBefore(
            recommendationPanel,
            confidenceBars.nextSibling
        );
    } else if (footer && footer.parentNode) {
        footer.parentNode.insertBefore(
            recommendationPanel,
            footer
        );
    } else {
        predictionResult.appendChild(recommendationPanel);
    }


    /* Display recommendations for the predicted category */

    function updateRecommendations() {

        const level = crowdLevelElement.textContent
            .trim()
            .toUpperCase();

        if (!planningGuidance[level]) {
            recommendationPanel.style.display = "none";
            return;
        }

        if (recommendationPanel.dataset.level === level) {
            recommendationPanel.style.display = "block";
            return;
        }

        const guidance = planningGuidance[level];

        const suggestionHTML = guidance.suggestions.map(
            function (suggestion) {
                return `
                    <li class="ep-rec-item">
                        <span class="ep-rec-check">✓</span>
                        <span>${suggestion}</span>
                    </li>
                `;
            }
        ).join("");

        recommendationPanel.innerHTML = `
            <div class="ep-rec-heading">
                <h3 class="ep-rec-title">
                    ✦ ${guidance.title}
                </h3>
                <span class="ep-rec-label">
                    SMART PLANNING GUIDANCE
                </span>
            </div>

            <p class="ep-rec-description">
                ${guidance.description}
            </p>

            <ul class="ep-rec-list">
                ${suggestionHTML}
            </ul>

            <div class="ep-rec-note">
                Note: These are general planning suggestions, not
                safety certifications. Organizers should follow
                venue capacity limits, applicable safety rules,
                and guidance from qualified event personnel.
            </div>
        `;

        recommendationPanel.dataset.level = level;
        recommendationPanel.style.display = "block";
    }


    /* Watch for new prediction results */

    const resultObserver = new MutationObserver(function () {
        updateRecommendations();
    });

    resultObserver.observe(predictionResult, {
        childList: true,
        subtree: true,
        characterData: true
    });

    /* Check whether a result already exists */

    updateRecommendations();

});
