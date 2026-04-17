# Audio Diarization Prototype

[![FastAPI](https://img.shields.io/badge/FastAPI-0.100.0+-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.13+-blue.svg?logo=python&logoColor=white)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An end-to-end, full-stack prototype that leverages the **SarvamAI API** to seamlessly transcribe and diarize uploaded audio files. The application utilizes a powerful backend built on **FastAPI** to securely process media, bundled with a highly responsive, modern Vanilla JS frontend interface featuring drag-and-drop functionality and interactive speaker identification timelines.

---

## 🎯 Features

- **Modern Web Interface**: Beautiful, responsive, and seamless two-column design utilizing the `Inter` font, soft glassmorphism effects, and premium transitions.
- **Drag & Drop Upload**: Instant audio format validation with interactive drag-over animations.
- **Dynamic Mode Selection**: Fine-tune your AI analysis using one of 5 optimized transcription modes, clearly documented via interactive tooltips:
    - `Translate` *(Default)*: Translates speech from any supported Indic language directly to English.
    - `Transcribe`: Standard transcription in original language with proper punctuation filtering.
    - `Verbatim`: Exact transcription including filler words, without normalization.
    - `Translit`: Pure romanization of the output.
    - `Codemix`: Intelligent codemixing retaining native languages and English separately.
- **Automated Memory Safety**: Includes a secure built-in background cleaner that immediately wipes trailing temp files and uploaded resources once memory states are processed.

---

## 🏗 System Architecture

- **Backend Context:** `FastAPI` + `uvicorn` processing streams dynamically through `sarvamai` Python SDK.
- **Frontend Architecture:** Static files served natively by `FastAPI.StaticFiles`, negating the need for separate proxy layers. 
- **Dependency Management:** Managed effortlessly and quickly using Astral's `uv`.

---

## 🚀 Getting Started

### Prerequisites

You must have [Python 3.13+](https://www.python.org/) and [`uv`](https://github.com/astral-sh/uv) installed on your system.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vaisakhpv033/Audio_Diarization_prototype.git
   cd Audio_Diarization_prototype
   ```

2. **Configure your Variables:**
   Create a `.env` file in the root directory and supply your SarvamAI Key:
   ```env
   SARVAM_API_KEY=your_sarvam_api_key_here
   ```

3. **Install Dependencies:**
   Since this project uses `uv` for hyper-fast dependency resolution, simply run:
   ```bash
   uv sync
   ```

### Running the Application

Start the FastAPI live server via uvicorn using `uv`:

```bash
uv run uvicorn main:app --reload
```

- Navigate your browser directly to **[http://localhost:8000](http://localhost:8000)**.
- Drag and drop your target audio file into the left panel.
- Select your **Transcription Mode**.
- Wait for the highly accurate, diarized timeline to formulate on the right!

---

## 🧹 Project Structure

```text
📁 Audio_Diarization_prototype
├── 📄 main.py                # Core FastAPI implementation and routing
├── 📄 pyproject.toml         # Embedded uv project declarations
├── 📄 .env                   # Environment API secrets (gitignored)
├── 📁 sarvam_frontend        # Client-side web portal
│   ├── 📄 index.html         # Application scaffolding point
│   ├── 📄 app.js             # Client asynchronous API binding
│   └── 📄 styles.css         # Stylized responsive design 
└── 📁 sarvam_testing
    └── 📄 speech_to_text.py  # SarvamAI dynamic wrapper and analyzer
```
