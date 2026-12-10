let sessionId = null;
let currentRecommendation = null;
const $ = (id) => document.getElementById(id);

async function readJsonResponse(response, fallbackMessage) {
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || fallbackMessage);
  return data;
}

function showRecommendation(data) {
  currentRecommendation = data.recommendation || null;

  if (!currentRecommendation) return;

  $("recommendationBox").classList.remove("hidden");
  $("recommendationMode").textContent =
    currentRecommendation.mode.replaceAll("_", " ").toUpperCase();
  $("recommendationReason").textContent = currentRecommendation.reason;
  $("recommendationSource").textContent =
    `Recommendation source: ${currentRecommendation.source || "AI"}`;

  $("viewControls").classList.remove("hidden");
  document.querySelectorAll(".view-btn").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.mode === data.selected_mode
    );
  });
}

async function loadVisualization(mode = null) {
  if (!sessionId) return;

  $("visualBtn").disabled = true;
  $("visualStatus").textContent = "Preparing interactive visualization...";

  try {
    const url = mode
      ? `/api/visualize/${sessionId}?mode=${encodeURIComponent(mode)}`
      : `/api/visualize/${sessionId}`;

    const response = await fetch(url, { method: "POST" });
    const data = await readJsonResponse(response, "Visualization failed.");

    $("diagram").src = `${data.visualization_url}&refresh=${Date.now()}`;
    $("diagram").classList.remove("hidden");
    $("visualStatus").textContent =
      `Showing ${data.selected_mode.replaceAll("_", " ")} representation. Hover over a node for details; click to keep its details selected.`;

    showRecommendation(data);
  } catch (err) {
    $("visualStatus").textContent = err.message;
  } finally {
    $("visualBtn").disabled = false;
  }
}

$("analyzeBtn").addEventListener("click", async () => {
  const file = $("schemaFile").files[0];
  if (!file) {
    $("status").textContent = "Please choose a JSON file first.";
    return;
  }

  const form = new FormData();
  form.append("file", file);
  $("analyzeBtn").disabled = true;
  $("status").textContent = "Reading schema and generating abstract...";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      body: form
    });
    const data = await readJsonResponse(response, "Analysis failed.");

    sessionId = data.session_id;
    currentRecommendation = null;
    $("abstractText").value = data.abstract;
    $("stats").textContent =
      `Structure extracted: ${data.graph_stats.nodes} nodes, ${data.graph_stats.connections} connections. Analysis mode: ${data.analysis_mode}.`;
    $("status").textContent = data.message;
    $("abstractPanel").classList.remove("hidden");
    $("visualPanel").classList.add("hidden");
    $("queryPanel").classList.add("hidden");
    $("recommendationBox").classList.add("hidden");
    $("viewControls").classList.add("hidden");
    $("diagram").classList.add("hidden");
    $("visualStatus").textContent = "";
    $("approvalStatus").textContent = "";
  } catch (err) {
    $("status").textContent = err.message;
  } finally {
    $("analyzeBtn").disabled = false;
  }
});

$("approveBtn").addEventListener("click", async () => {
  if (!sessionId) return;

  $("approvalStatus").textContent = "Saving approval...";

  try {
    const response = await fetch("/api/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        abstract: $("abstractText").value
      })
    });

    const data = await readJsonResponse(response, "Approval failed.");
    $("approvalStatus").textContent = data.message;
    $("visualPanel").classList.remove("hidden");
    $("queryPanel").classList.remove("hidden");
  } catch (err) {
    $("approvalStatus").textContent = err.message;
  }
});

$("visualBtn").addEventListener("click", () => loadVisualization());

document.querySelectorAll(".view-btn").forEach((button) => {
  button.addEventListener("click", () => loadVisualization(button.dataset.mode));
});

$("askBtn").addEventListener("click", async () => {
  if (!sessionId) return;

  const question = $("question").value.trim();
  if (!question) return;

  $("answer").textContent = "Thinking...";

  try {
    const response = await fetch("/api/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, question })
    });

    const data = await readJsonResponse(response, "Query failed.");
    $("answer").textContent = `${data.answer}\n\nMode: ${data.answer_mode}`;
  } catch (err) {
    $("answer").textContent = err.message;
  }
});

$("question").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("askBtn").click();
});
