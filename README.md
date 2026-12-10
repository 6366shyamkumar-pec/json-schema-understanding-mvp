
# JSON Schema Understanding MVP

**AI-assisted JSON Schema analysis, explanation, and interactive visualization**

A proof of concept that helps users understand complex JSON Schemas by extracting their structure, generating a plain-language explanation, and presenting the schema as an interactive graph.

> **Project status:** Minimum viable product (MVP) / local proof of concept  
> **Primary goal:** Make complex JSON Schema structures easier to inspect and understand.

## 1. Overview

Large JSON Schemas can contain deeply nested objects, arrays, required fields, constraints, and reusable definitions. Understanding a large schema by reading raw JSON can be time-consuming.

This application provides a workflow to:

1. Upload a JSON Schema file.
2. Extract structural facts using Python.
3. Generate a plain-language abstract using an LLM when configured, or use the clearly identified demo fallback.
4. Review, edit, and approve the abstract.
5. Generate an interactive visualization.
6. Inspect individual nodes and ask questions about the uploaded schema.

The application analyses the **schema definition**. It does not analyse live customer records or connect to a production database.

## 2. Problem Statement

Large JSON Schemas can be difficult to understand quickly because their structure may be deeply nested and spread across many properties and definitions.

Users need a convenient way to identify:
- The overall structure of a schema.
- Object, array, and primitive-value properties.
- Parent-child relationships between properties.
- Required and optional fields.
- Available descriptions and validation constraints.

## 3. Proposed Solution

The application combines deterministic Python-based structural extraction with optional LLM-assisted explanation.

Python parses the uploaded schema and derives structural facts. When configured, an LLM helps explain those facts in natural language. The user can review and approve the abstract before exploring the schema through an interactive PyVis graph.

The structural graph is based on the parsed schema hierarchy. The LLM does not execute code or independently determine the underlying schema structure.

## 4. Key Features

### Schema upload and analysis
- Upload a JSON Schema in JSON format.
- Parse the schema and extract structural information.
- Display the number of extracted nodes and connections.

### Abstract generation and approval
- Generate a human-readable explanation of the schema.
- Use an LLM when a compatible provider is configured.
- Use a clearly labelled demo fallback when an LLM is not configured.
- Allow the user to review and edit the abstract before approval.

### Interactive schema visualization
- Explore the schema as a node-and-edge graph.
- Choose from the available representations:
  - **Hierarchical tree** — emphasizes parent-child structure.
  - **Flowchart** — presents the structure in a directional layout.
  - **Network graph** — uses a force-directed layout to explore connections.
- Hover over a node to preview its details.
- Click a node to keep its details selected in the node inspector.
- View available structural information such as node path, type, required/optional status, descriptions, constraints, and connected paths when present in the parsed schema.

The available details depend on the information defined in the uploaded schema.

### Schema question answering
- Ask basic questions about the uploaded schema.
- In demo mode, the application uses keyword-based matching.
- Natural-language answers using an LLM require a compatible LLM configuration.

## 5. Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Backend | Python | Schema processing and application logic |
| Web framework | FastAPI | HTTP endpoints and application serving |
| Visualization | PyVis | Interactive 2D graph |
| Frontend | HTML, CSS, JavaScript | User interface and interactions |
| AI explanation | OpenAI-compatible LLM API (optional) | Plain-language explanation and supported AI-assisted tasks |
| Configuration | `.env` | Local provider configuration |

## 6. High-Level Architecture

```text
                 User
                  |
                  v
       HTML / CSS / JavaScript
                  |
                  v
              FastAPI
                  |
          Upload JSON Schema
                  |
                  v
       Python Schema Processing
                  |
          Extracted Structure
             /          \
            v            v
    Abstract Builder   Graph Builder
            |            |
            v            v
    Optional LLM       PyVis Graph
            |            |
            v            v
     Review / Approve  Interactive View
            |
            v
       Schema Q&A
```

- **Frontend:** accepts the schema, displays the abstract and visualization, and sends user questions.
- **FastAPI:** coordinates backend operations.
- **Python processing:** parses the schema and extracts structural facts.
- **LLM integration:** optionally generates explanations using an OpenAI-compatible chat-completions endpoint.
- **PyVis:** renders the extracted schema structure as an interactive 2D graph.

## 7. Application Workflow

1. Start the FastAPI application.
2. Open the application in a browser.
3. Upload a JSON Schema.
4. Review the generated abstract.
5. Edit the abstract if necessary and approve it.
6. Generate the recommended visualization.
7. Explore the graph and inspect individual nodes.
8. Ask questions about the uploaded schema.

## 8. Project Structure

```text
schema_understanding_mvp/
|
|-- frontend/
|   |-- index.html
|   |-- script.js
|   |-- style.css
|
|-- sample/
|   |-- 01_ecommerce_schema.json
|   |-- 02_employee_onboarding_workflow.json
|   |-- 03_university_management_network.json
|   |-- TMF629-Customer-v4.0.0.swagger.json
|   |-- complex_customer_orders_schema.json
|
|-- outputs/              # Generated runtime files; not committed
|-- main.py               # FastAPI application and backend logic
|-- requirements.txt
|-- .env.example
|-- .gitignore
|-- README.md
```

## 9. Setup and Installation

### Prerequisites
- Windows, macOS, or Linux
- Python 3.10 or newer
- Git
- VS Code (recommended)

### Windows setup (PowerShell)

Clone the repository and move into the project directory:

```powershell
git clone https://github.com/6366shyamkumar-pec/json-schema-understanding-mvp.git
cd json-schema-understanding-mvp
```

Create and activate a virtual environment:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
```

If PowerShell blocks environment activation, run this in the current terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

Install the dependencies:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Configure an LLM (optional)

The application can run in demo mode without an LLM API key. To use a compatible LLM provider:

1. Copy `.env.example` to `.env`.
2. Set the provider's documented values for `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL`.
3. Keep `.env` local. **Never commit API keys or other secrets to GitHub.**

The application expects an OpenAI-compatible `/chat/completions` endpoint. Use the base URL and model identifier documented by the provider selected by your team.

### Run the application

From the project root, with the virtual environment activated:

```powershell
uvicorn main:app --reload
```

Open:

```text
http://127.0.0.1:8000
```

## 10. Sample Schemas

The repository includes sample schemas for testing different structures:

| File | Intended example |
|---|---|
| `01_ecommerce_schema.json` | E-commerce schema |
| `02_employee_onboarding_workflow.json` | Employee onboarding workflow |
| `03_university_management_network.json` | University management structure |
| `TMF629-Customer-v4.0.0.swagger.json` | TMF629 customer-related schema |
| `complex_customer_orders_schema.json` | Complex customer orders schema |

Upload one of these files through the application interface to test the workflow.

## 11. Current Limitations

This is an MVP intended for demonstration and further development.

- Session data is held in memory and is lost when the server restarts.
- The upload limit is 2 MB.
- The application analyses the schema definition, not actual customer or business records.
- The graph represents relationships derived from the parsed schema structure; it does not automatically establish database foreign-key relationships.
- External `$ref` resolution is not implemented.
- Demo-mode question answering uses keyword matching rather than full natural-language reasoning.
- LLM-assisted functionality requires a correctly configured compatible provider.
- The application is a local proof of concept, not a production-secure, multi-user service.

## 12. Potential Future Enhancements

Possible next steps include:
- Support for resolving local and external `$ref` references.
- More advanced schema validation and diagnostics.
- Improved visualization for very large schemas.
- Export options for generated diagrams and analysis reports.
- Persistent session and project storage.
- Authentication, authorization, and production deployment controls.
- Integration with approved data sources or databases, with suitable access controls.

These are potential enhancements and should not be considered implemented features unless they are added and verified.

## 13. Security Notes

- Do not commit `.env`, API keys, passwords, access tokens, or private business data.
- Keep local configuration in `.env`; use `.env.example` only for placeholder variable names.
- Review sample files before publishing to ensure they do not contain real personal or confidential data.
- Do not upload confidential company schemas to an unapproved environment.

## 14. Explain It Simply

The user uploads a JSON Schema. FastAPI receives it, and Python extracts its structure. The application generates an explanation using an optional LLM or a clearly labelled demo fallback. The user reviews and approves the explanation, then explores the schema through a PyVis graph and asks questions about its structure.

---

**Repository:** https://github.com/6366shyamkumar-pec/json-schema-understanding-mvp
