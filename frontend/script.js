let sessionId = null;
const $ = (id) => document.getElementById(id);

$("analyzeBtn").addEventListener("click", async () => {
  const file = $("schemaFile").files[0];
  if (!file) { $("status").textContent = "Please choose a JSON file first."; return; }
  const form = new FormData();
  form.append("file", file);
  $("analyzeBtn").disabled = true;
  $("status").textContent = "Reading schema and generating abstract...";
  try {
    const response = await fetch("/api/analyze", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Analysis failed.");
    sessionId = data.session_id;
    $("abstractText").value = data.abstract;
    $("stats").textContent = `Structure extracted: ${data.graph_stats.nodes} nodes, ${data.graph_stats.connections} connections. Analysis mode: ${data.analysis_mode}.`;
    $("status").textContent = data.message;
    $("abstractPanel").classList.remove("hidden");
    $("visualPanel").classList.add("hidden");
    $("queryPanel").classList.add("hidden");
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
      body: JSON.stringify({ session_id: sessionId, abstract: $("abstractText").value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Approval failed.");
    $("approvalStatus").textContent = data.message;
    $("visualPanel").classList.remove("hidden");
    $("queryPanel").classList.remove("hidden");
  } catch (err) {
    $("approvalStatus").textContent = err.message;
  }
});

$("visualBtn").addEventListener("click", async () => {
  if (!sessionId) return;
  $("visualBtn").disabled = true;
  try {
    const response = await fetch(`/api/visualize/${sessionId}`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Visualization failed.");
    $("diagram").src = data.visualization_url;
    $("diagram").classList.remove("hidden");
  } catch (err) {
    alert(err.message);
  } finally {
    $("visualBtn").disabled = false;
  }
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
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Query failed.");
    $("answer").textContent = `${data.answer}\n\nMode: ${data.answer_mode}`;
  } catch (err) {
    $("answer").textContent = err.message;
  }
});
