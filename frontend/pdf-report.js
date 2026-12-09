
/* =========================================================
   EVENTPULSE AI - COMBINED PDF ANALYSIS REPORT
   Includes normal prediction + scenario comparison
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("scenarioComparison");

    if (!section || document.getElementById("downloadPdfReport")) {
        return;
    }

    // Add a separate report button without changing existing features.
    const reportButton = document.createElement("button");
    reportButton.type = "button";
    reportButton.id = "downloadPdfReport";
    reportButton.className = "compare-button";
    reportButton.textContent = "Download Complete PDF Report";
    reportButton.style.marginLeft = "10px";

    const button = document.getElementById("compareScenariosButton");
    button.insertAdjacentElement("afterend", reportButton);

    reportButton.addEventListener("click", async () => {
        const originalText = reportButton.textContent;

        try {
            const crowdLevelElement = document.getElementById("crowdLevel");
            const confidenceElement = document.getElementById("confidenceBars");
            const predictionMessage = document.getElementById("resultMessage");
            const comparisonResults = document.getElementById("comparisonResults");

            const crowdLevel = crowdLevelElement?.textContent.trim() || "";

            if (!crowdLevel || !["LOW", "MEDIUM", "HIGH"].includes(crowdLevel.toUpperCase())) {
                throw new Error("Please generate a normal event prediction first.");
            }

            if (
                !comparisonResults ||
                comparisonResults.style.display === "none" ||
                !document.getElementById("scenarioAResult")?.textContent.trim() ||
                !document.getElementById("scenarioBResult")?.textContent.trim()
            ) {
                throw new Error("Please compare Scenario A and Scenario B first.");
            }

            if (!window.jspdf || !window.jspdf.jsPDF) {
                throw new Error("PDF library did not load. Check your internet connection and refresh the page.");
            }

            reportButton.disabled = true;
            reportButton.textContent = "Preparing PDF Report...";

            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF("p", "mm", "a4");

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 16;
            const contentWidth = pageWidth - margin * 2;

            const navy = [10, 25, 48];
            const blue = [43, 119, 220];
            const cyan = [30, 190, 210];
            const pale = [239, 246, 255];
            const grey = [90, 105, 125];
            const dark = [27, 43, 65];

            let y = 20;

            // ---------------- HELPERS ----------------

            function checkPageSpace(required = 15) {
                if (y + required > pageHeight - 20) {
                    pdf.addPage();
                    y = 20;
                }
            }

            function addSectionHeading(title) {
                checkPageSpace(18);
                pdf.setFillColor(...pale);
                pdf.roundedRect(margin, y, contentWidth, 10, 2, 2, "F");
                pdf.setTextColor(...blue);
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(11);
                pdf.text(title, margin + 4, y + 6.8);
                y += 16;
            }

            function addParagraph(text, fontSize = 9) {
                if (!text) return;

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(fontSize);
                pdf.setTextColor(...dark);

                const lines = pdf.splitTextToSize(
                    String(text),
                    contentWidth
                );

                checkPageSpace(lines.length * 5 + 4);
                pdf.text(lines, margin, y);
                y += lines.length * 5 + 4;
            }

            function addTable(rows, firstColumnWidth = 65) {
                const secondColumnWidth = contentWidth - firstColumnWidth;

                rows.forEach(([label, value]) => {
                    const labelLines = pdf.splitTextToSize(
                        String(label),
                        firstColumnWidth - 6
                    );

                    const valueLines = pdf.splitTextToSize(
                        String(value ?? "Not available"),
                        secondColumnWidth - 6
                    );

                    const rowHeight = Math.max(
                        9,
                        Math.max(labelLines.length, valueLines.length) * 4.5 + 4
                    );

                    checkPageSpace(rowHeight + 2);

                    pdf.setFillColor(248, 250, 253);
                    pdf.rect(margin, y, contentWidth, rowHeight, "F");

                    pdf.setDrawColor(222, 231, 241);
                    pdf.rect(margin, y, contentWidth, rowHeight);

                    pdf.setFont("helvetica", "bold");
                    pdf.setFontSize(8.5);
                    pdf.setTextColor(...grey);
                    pdf.text(labelLines, margin + 3, y + 5.5);

                    pdf.setFont("helvetica", "normal");
                    pdf.setTextColor(...dark);
                    pdf.text(valueLines, margin + firstColumnWidth + 3, y + 5.5);

                    y += rowHeight;
                });

                y += 5;
            }

            function getFormDetails(formId) {
                const form = document.getElementById(formId);
                if (!form) return [];

                return Array.from(form.elements)
                    .filter(element =>
                        element.name &&
                        !["button", "submit"].includes(element.type)
                    )
                    .map(element => {
                        const label =
                            form.querySelector(`label[for="${element.id}"]`)?.textContent.trim() ||
                            element.name.replaceAll("_", " ");

                        return [
                            label,
                            element.value || "Not entered"
                        ];
                    });
            }

            function getConfidenceText(element) {
                return element?.innerText?.trim() || "Confidence details not available";
            }

            // ---------------- REPORT HEADER ----------------

            pdf.setFillColor(...navy);
            pdf.rect(0, 0, pageWidth, 49, "F");

            pdf.setTextColor(255, 255, 255);
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(22);
            pdf.text("EVENTPULSE AI", margin, 19);

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(10);
            pdf.setTextColor(195, 218, 245);
            pdf.text("LOCAL EVENT CROWD LEVEL PREDICTOR", margin, 27);

            pdf.setFontSize(9);
            pdf.text("COMBINED EVENT ANALYSIS REPORT", margin, 36);

            pdf.setFillColor(...cyan);
            pdf.roundedRect(pageWidth - 53, 12, 37, 10, 3, 3, "F");

            pdf.setTextColor(...navy);
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(8);
            pdf.text("AI REPORT", pageWidth - 34.5, 18.5, { align: "center" });

            y = 60;

            pdf.setTextColor(...dark);
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(9);

            const generatedAt = new Date().toLocaleString();
            pdf.text(`Generated: ${generatedAt}`, margin, y);
            y += 12;

            // ---------------- NORMAL PREDICTION ----------------

            addSectionHeading("1. NORMAL EVENT PREDICTION");

            const formDetails = getFormDetails("predictionForm");

            if (formDetails.length) {
                addTable(formDetails);
            } else {
                addParagraph("Event input details could not be read from the prediction form.");
            }

            const predictionRows = [
                ["Predicted Crowd Level", crowdLevel.toUpperCase()],
                ["Prediction Message", predictionMessage?.textContent.trim() || "Prediction completed"],
                ["Confidence Percentages", getConfidenceText(confidenceElement)]
            ];

            addTable(predictionRows, 65);

            // Collect the smart recommendations already displayed by the app.
            const recommendationCandidates = Array.from(
                document.querySelectorAll(
                    "#predictionResult h3, #predictionResult h4, #predictionResult li, #predictionResult p"
                )
            )
                .map(element => element.textContent.trim())
                .filter(Boolean);

            if (recommendationCandidates.length) {
                addSectionHeading("SMART EVENT-PLANNING RECOMMENDATIONS");
                recommendationCandidates.forEach(item => {
                    addParagraph(`• ${item}`, 8.5);
                });
            }

            // ---------------- SCENARIO COMPARISON ----------------

            addSectionHeading("2. EVENT SCENARIO COMPARISON");

            const scenarioA = getFormDetails("scenarioA");
            const scenarioB = getFormDetails("scenarioB");

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(10);
            pdf.setTextColor(...blue);
            checkPageSpace(10);
            pdf.text("SCENARIO A", margin, y);
            y += 7;
            addTable(scenarioA);

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(10);
            pdf.setTextColor(...blue);
            checkPageSpace(10);
            pdf.text("SCENARIO B", margin, y);
            y += 7;
            addTable(scenarioB);

            addSectionHeading("COMPARISON PREDICTION RESULTS");

            const scenarioAResult =
                document.getElementById("scenarioAResult")?.innerText.trim() ||
                "Not available";

            const scenarioBResult =
                document.getElementById("scenarioBResult")?.innerText.trim() ||
                "Not available";

            addParagraph("Scenario A Prediction", 9);
            addParagraph(scenarioAResult, 8.5);

            addParagraph("Scenario B Prediction", 9);
            addParagraph(scenarioBResult, 8.5);

            addSectionHeading("COMPARISON INSIGHT");

            const summary =
                document.getElementById("comparisonSummary")?.innerText.trim() ||
                "No comparison insight available.";

            addParagraph(summary, 9);

            // ---------------- IMPORTANT NOTE ----------------

            addSectionHeading("REPORT NOTE");

            addParagraph(
                "This report contains predictions generated by the EventPulse AI Random Forest model using the event details provided. Confidence percentages represent the model's prediction probabilities, not guaranteed real-world outcomes.",
                8.5
            );

            addParagraph(
                "The planning recommendations are general suggestions. Event organizers must follow venue capacity limits, local safety rules and guidance from qualified event-safety personnel.",
                8.5
            );

            // ---------------- FOOTERS ----------------

            const totalPages = pdf.internal.getNumberOfPages();

            for (let page = 1; page <= totalPages; page++) {
                pdf.setPage(page);

                pdf.setDrawColor(220, 229, 239);
                pdf.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(8);
                pdf.setTextColor(...grey);

                pdf.text("EventPulse AI | Combined Analysis Report", margin, pageHeight - 8);
                pdf.text(
                    `Page ${page} of ${totalPages}`,
                    pageWidth - margin,
                    pageHeight - 8,
                    { align: "right" }
                );
            }

            const dateStamp = new Date().toISOString().slice(0, 10);
            pdf.save(`EventPulse_AI_Analysis_Report_${dateStamp}.pdf`);

        } catch (error) {
            alert(error.message || "Unable to generate the PDF report.");

        } finally {
            reportButton.disabled = false;
            reportButton.textContent = originalText;
        }
    });
});
