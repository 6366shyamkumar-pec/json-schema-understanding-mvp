# JSON Schema Understanding MVP

A small proof of concept for Raja's core requirement:

1. Upload a JSON Schema.
2. Extract its structure using Python.
3. Generate an explanatory abstract (LLM if configured; otherwise a clearly labelled demo fallback).
4. Let the user edit and approve the abstract.
5. Generate an interactive 2D graph using PyVis.
6. Ask basic questions about the schema.

## Requirements

- Python 3.10 or newer
- VS Code (recommended)
- An LLM API key is optional for the first local run. Without it, the app runs in DEMO mode and does not pretend that the fallback is an LLM.

## Windows setup (PowerShell)

Open the project folder in VS Code, then open Terminal > New Terminal.

```powershell
py --version
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If PowerShell blocks environment activation, run this once in the current terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

## Configure an LLM (optional but required for genuine LLM analysis)

1. Copy `.env.example` to `.env`.
2. Fill in `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL` for the provider selected by your team.
3. Never share or commit `.env`.

The app expects an OpenAI-compatible `/chat/completions` endpoint. If Raja's company has a chosen LLM provider, use its documented base URL and model identifier.

## Run

```powershell
uvicorn main:app --reload
```

Open http://127.0.0.1:8000 in your browser.

Upload `sample/customer_orders_schema.json` to test the workflow.

## Important MVP limitations

- Session data is held in memory and disappears when the server restarts.
- The upload limit is 2 MB.
- This version analyses the schema, not the actual records.
- The demo query mode performs keyword matching. Natural-language answers require an LLM configuration.
- The graph is built from the parsed schema structure. The LLM does not execute Python code or directly control package installation.
- Advanced JSON Schema features such as resolving external `$ref` files are not implemented yet.
- This is a local proof of concept, not a production-secure multi-company service.

## Explain it simply

FastAPI receives the uploaded schema. Python extracts the exact structure. The LLM explains that structure in plain language. The user checks and approves the explanation. PyVis then draws the schema as an interactive 2D node-and-edge graph. The query endpoint answers questions about the schema.
