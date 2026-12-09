
// ==================================================
// EVENTPULSE AI - MODEL PERFORMANCE DASHBOARD
// Displays actual Random Forest evaluation results
// ==================================================

const PERFORMANCE_API = "http://127.0.0.1:8000";

async function loadModelPerformance() {

    // Prevent duplicate dashboard creation
    if (document.getElementById("performanceDashboard")) {
        return;
    }

    const dashboard = document.createElement("section");

    dashboard.id = "performanceDashboard";

    dashboard.style.cssText = `
        margin: 30px 0;
        padding: 28px;
        background: #101d30;
        border: 1px solid #20334d;
        border-radius: 16px;
        color: #edf4ff;
        font-family: inherit;
        width: 100%;
        box-sizing: border-box;
    `;

    dashboard.innerHTML = `
        <div style="margin-bottom:25px;">
            <div style="
                color:#35d6e8;
                font-size:12px;
                font-weight:700;
                letter-spacing:1.5px;
                margin-bottom:8px;
            ">
                MACHINE LEARNING ANALYTICS
            </div>

            <h2 style="font-size:24px;margin:0 0 8px;">
                Model Performance
            </h2>

            <p style="
                color:#91a2ba;
                font-size:13px;
                line-height:1.6;
                margin:0;
            ">
                Evaluation results of the trained
                Random Forest classification model.
            </p>
        </div>

        <div id="performanceLoading"
             style="color:#91a2ba;padding:15px 0;">
            Loading model performance...
        </div>

        <div id="performanceContent"></div>
    `;

    // Place dashboard inside the main content area
    const container =
        document.querySelector(".main-content") ||
        document.querySelector("main") ||
        document.querySelector(".content") ||
        document.body;

    container.appendChild(dashboard);

    try {

        const response = await fetch(
            `${PERFORMANCE_API}/model-performance`
        );

        if (!response.ok) {
            throw new Error("Performance API request failed.");
        }

        const data = await response.json();

        if (data.status !== "success") {
            throw new Error("Performance data unavailable.");
        }

        const loading =
            document.getElementById("performanceLoading");

        const content =
            document.getElementById("performanceContent");

        loading.remove();

        // ==========================================
        // PERFORMANCE SUMMARY CARDS
        // ==========================================

        const cards = document.createElement("div");

        cards.style.cssText = `
            display:grid;
            grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
            gap:14px;
            margin-bottom:28px;
        `;

        const metrics = [
            {
                name: "Accuracy",
                value: `${data.accuracy}%`,
                description: "Overall correct predictions",
                color: "#35d6e8"
            },
            {
                name: "Precision",
                value: `${(data.macro_average.precision * 100).toFixed(0)}%`,
                description: "Macro average",
                color: "#438cff"
            },
            {
                name: "Recall",
                value: `${(data.macro_average.recall * 100).toFixed(0)}%`,
                description: "Macro average",
                color: "#28c994"
            },
            {
                name: "F1 Score",
                value: `${(data.macro_average.f1_score * 100).toFixed(0)}%`,
                description: "Macro average",
                color: "#a78bfa"
            }
        ];

        metrics.forEach(metric => {

            const card = document.createElement("div");

            card.style.cssText = `
                background:#0b1729;
                border:1px solid #20334d;
                border-radius:12px;
                padding:18px;
            `;

            const heading = document.createElement("div");
            heading.textContent = metric.name;
            heading.style.cssText = `
                color:#91a2ba;
                font-size:13px;
                margin-bottom:12px;
            `;

            const value = document.createElement("div");
            value.textContent = metric.value;
            value.style.cssText = `
                font-size:30px;
                font-weight:750;
                color:${metric.color};
                margin-bottom:7px;
            `;

            const description = document.createElement("div");
            description.textContent = metric.description;
            description.style.cssText = `
                color:#91a2ba;
                font-size:11px;
            `;

            card.append(heading, value, description);
            cards.appendChild(card);
        });

        content.appendChild(cards);

        // ==========================================
        // TRAINING AND TESTING RECORDS
        // ==========================================

        const records = document.createElement("div");

        records.style.cssText = `
            display:flex;
            flex-wrap:wrap;
            gap:14px;
            margin-bottom:30px;
        `;

        [
            ["Training Records", data.training_records],
            ["Testing Records", data.testing_records]
        ].forEach(([label, value]) => {

            const box = document.createElement("div");

            box.style.cssText = `
                flex:1;
                min-width:140px;
                background:#0b1729;
                padding:17px;
                border:1px solid #20334d;
                border-radius:12px;
            `;

            box.innerHTML = `
                <div style="color:#91a2ba;font-size:12px;">
                    ${label}
                </div>
                <div style="
                    color:#edf4ff;
                    font-size:24px;
                    font-weight:700;
                    margin-top:7px;
                ">
                    ${Number(value).toLocaleString("en-IN")}
                </div>
            `;

            records.appendChild(box);
        });

        content.appendChild(records);

        // ==========================================
        // CLASSIFICATION REPORT
        // ==========================================

        const reportTitle = document.createElement("h3");

        reportTitle.textContent = "Classification Report";

        reportTitle.style.cssText = `
            font-size:18px;
            margin:0 0 14px;
        `;

        content.appendChild(reportTitle);

        const reportWrapper = document.createElement("div");

        reportWrapper.style.cssText = `
            overflow-x:auto;
            margin-bottom:30px;
        `;

        const table = document.createElement("table");

        table.style.cssText = `
            width:100%;
            min-width:440px;
            border-collapse:collapse;
            font-size:13px;
            text-align:left;
        `;

        const headers = [
            "Crowd Level",
            "Precision",
            "Recall",
            "F1 Score",
            "Support"
        ];

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        headers.forEach(header => {

            const th = document.createElement("th");

            th.textContent = header;

            th.style.cssText = `
                padding:13px 10px;
                color:#91a2ba;
                border-bottom:1px solid #20334d;
            `;

            headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");

        ["LOW", "MEDIUM", "HIGH"].forEach(level => {

            const item = data.classification_report[level];

            const row = document.createElement("tr");

            const values = [
                level,
                `${(item.precision * 100).toFixed(0)}%`,
                `${(item.recall * 100).toFixed(0)}%`,
                `${(item.f1_score * 100).toFixed(0)}%`,
                item.support
            ];

            values.forEach((value, index) => {

                const td = document.createElement("td");

                td.textContent = value;

                td.style.cssText = `
                    padding:14px 10px;
                    border-bottom:1px solid #20334d;
                    color:${index === 0 ? "#35d6e8" : "#edf4ff"};
                    font-weight:${index === 0 ? "700" : "400"};
                `;

                row.appendChild(td);
            });

            tbody.appendChild(row);
        });

        table.appendChild(tbody);
        reportWrapper.appendChild(table);
        content.appendChild(reportWrapper);

        // ==========================================
        // CONFUSION MATRIX
        // ==========================================

        const matrixTitle = document.createElement("h3");

        matrixTitle.textContent = "Confusion Matrix";

        matrixTitle.style.cssText = `
            font-size:18px;
            margin:0 0 8px;
        `;

        content.appendChild(matrixTitle);

        const matrixDescription = document.createElement("p");

        matrixDescription.textContent =
            "Rows represent actual crowd levels. Columns represent predicted crowd levels.";

        matrixDescription.style.cssText = `
            color:#91a2ba;
            font-size:12px;
            line-height:1.6;
            margin:0 0 16px;
        `;

        content.appendChild(matrixDescription);

        const matrixWrapper = document.createElement("div");

        matrixWrapper.style.cssText = `
            overflow-x:auto;
            margin-bottom:25px;
        `;

        const matrix = document.createElement("table");

        matrix.style.cssText = `
            width:100%;
            max-width:550px;
            border-collapse:separate;
            border-spacing:7px;
            text-align:center;
        `;

        const labels = data.confusion_matrix.labels;
        const values = data.confusion_matrix.values;

        const matrixHead = document.createElement("thead");
        const matrixHeader = document.createElement("tr");

        ["Actual / Predicted", ...labels].forEach(label => {

            const th = document.createElement("th");

            th.textContent = label;

            th.style.cssText = `
                padding:10px 6px;
                color:#91a2ba;
                font-size:11px;
            `;

            matrixHeader.appendChild(th);
        });

        matrixHead.appendChild(matrixHeader);
        matrix.appendChild(matrixHead);

        const matrixBody = document.createElement("tbody");

        labels.forEach((label, rowIndex) => {

            const row = document.createElement("tr");

            const rowLabel = document.createElement("th");

            rowLabel.textContent = label;

            rowLabel.style.cssText = `
                color:#35d6e8;
                font-size:12px;
                padding:10px 5px;
            `;

            row.appendChild(rowLabel);

            values[rowIndex].forEach((value, columnIndex) => {

                const cell = document.createElement("td");

                const correct = rowIndex === columnIndex;

                cell.textContent = value;

                cell.style.cssText = `
                    padding:20px 10px;
                    border-radius:9px;
                    font-size:19px;
                    font-weight:700;
                    color:#edf4ff;
                    background:${correct ? "#12543f" : "#27364c"};
                    border:1px solid ${correct ? "#28c994" : "#344861"};
                `;

                row.appendChild(cell);
            });

            matrixBody.appendChild(row);
        });

        matrix.appendChild(matrixBody);
        matrixWrapper.appendChild(matrix);
        content.appendChild(matrixWrapper);

        // ==========================================
        // EXPLANATION
        // ==========================================

        const note = document.createElement("div");

        note.style.cssText = `
            background:#0b1729;
            border:1px solid #20334d;
            border-radius:10px;
            padding:16px;
            color:#91a2ba;
            font-size:12px;
            line-height:1.8;
        `;

        note.textContent =
            "Evaluation note: These results come from the project's 100-record test split. Accuracy is not a guarantee of real-world performance. The confusion matrix shows correct predictions on the diagonal and incorrect predictions outside the diagonal.";

        content.appendChild(note);

    } catch (error) {

        const loading =
            document.getElementById("performanceLoading");

        if (loading) {
            loading.textContent =
                "Unable to load performance results. Please check the backend.";
            loading.style.color = "#fb7185";
        }

        console.error(
            "Model Performance Error:",
            error
        );
    }
}


// ==========================================
// INITIALIZE
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        loadModelPerformance
    );

} else {

    loadModelPerformance();

}
