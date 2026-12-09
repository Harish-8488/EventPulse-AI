
const INSIGHTS_API = "http://127.0.0.1:8000";

async function loadModelInsights() {
    const resultPanel = document.getElementById("resultPanel");

    if (!resultPanel) {
        console.error("Result panel not found.");
        return;
    }

    if (document.getElementById("modelInsightsPanel")) return;

    const panel = document.createElement("section");
    panel.id = "modelInsightsPanel";

    panel.style.cssText = `
        margin-top: 24px;
        padding: 24px;
        background: #101d30;
        border: 1px solid #20334d;
        border-radius: 14px;
        color: #edf4ff;
    `;

    panel.innerHTML = `
        <h3 style="margin:0 0 8px;font-size:20px;">
            Model Intelligence
        </h3>

        <p style="color:#91a2ba;font-size:13px;line-height:1.6;">
            Understand which event details influence
            the trained Random Forest model overall.
        </p>

        <div id="insightsLoading">
            Loading model insights...
        </div>

        <div id="insightsContent"></div>

        <p style="
            margin-top:20px;
            padding-top:14px;
            border-top:1px solid #20334d;
            color:#91a2ba;
            font-size:12px;
            line-height:1.6;
        ">
            Note: Feature importance shows overall model behaviour.
            It does not represent prediction confidence or prove causation.
        </p>
    `;

    resultPanel.appendChild(panel);

    try {
        const response = await fetch(
            `${INSIGHTS_API}/model-insights`
        );

        if (!response.ok) {
            throw new Error("Unable to load model insights.");
        }

        const data = await response.json();

        if (data.status !== "success") {
            throw new Error(data.message || "Insights unavailable.");
        }

        document.getElementById("insightsLoading").remove();

        const content = document.getElementById("insightsContent");

        data.features.forEach((item, index) => {
            const value = Math.max(
                0,
                Math.min(100, Number(item.importance) || 0)
            );

            const row = document.createElement("div");
            row.style.margin = "20px 0";

            const heading = document.createElement("div");
            heading.style.cssText = `
                display:flex;
                justify-content:space-between;
                gap:12px;
                margin-bottom:8px;
                font-size:14px;
            `;

            const name = document.createElement("span");
            name.textContent = `${index + 1}. ${item.feature}`;

            const percentage = document.createElement("strong");
            percentage.style.color = "#35d6e8";
            percentage.textContent = `${value.toFixed(2)}%`;

            heading.append(name, percentage);

            const track = document.createElement("div");
            track.style.cssText = `
                width:100%;
                height:10px;
                background:#20334d;
                border-radius:20px;
                overflow:hidden;
            `;

            const bar = document.createElement("div");
            bar.style.cssText = `
                width:${value}%;
                height:100%;
                background:linear-gradient(90deg,#438cff,#35d6e8);
                border-radius:20px;
            `;

            track.appendChild(bar);
            row.append(heading, track);
            content.appendChild(row);
        });

    } catch (error) {
        const loading = document.getElementById("insightsLoading");

        if (loading) {
            loading.textContent =
                "Unable to load insights. Please check the backend.";
            loading.style.color = "#fb7185";
        }

        console.error(error);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadModelInsights);
} else {
    loadModelInsights();
}
