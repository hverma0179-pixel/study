# StudyNest Personal

A local personal study site that reads PDF page images with Gemini or an optional local Ollama vision model. It keeps transcription separate from generated notes, flags unclear text, and saves PDFs, progress and quiz results in work/personal.

## Run with Gemini on Windows

1. Install Node.js 24 and open the repository folder in PowerShell.
2. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/).
3. Run the following commands in the same terminal.

~~~powershell
npm ci
$env:GEMINI_API_KEY="your-key-here"
npm run personal
~~~

4. Open http://127.0.0.1:3001. Select Gemini, choose a PDF and create notes. Use Resume after a temporary error.

The default model is gemini-3.5-flash-lite. Set GEMINI_MODEL to another available image-capable model before starting if needed. The key stays on the server and is never shown in the page. Restart the server after changing environment variables.

Gemini receives each page image. Unpaid-tier inputs and outputs may be used to improve Google products and reviewed by humans. Avoid sensitive or confidential material. Model availability, billing and quotas depend on the Google project. Review the [Gemini API terms](https://aistudio.google.com/docs/terms) and [rate limits](https://aistudio.google.com/docs/rate-limits).

## Optional local Ollama

Install [Ollama](https://ollama.com/download), run ollama pull gemma3:4b and keep Ollama running. Choose Ollama in the provider list. Set PERSONAL_VISION_MODEL to another installed vision model if needed. The local Ollama address is http://127.0.0.1:11434.

## Notes

- This personal server listens on the local computer. The existing Render web service remains unchanged.
- PDFs are limited to 100 MB and 1,000 pages. Processing is sequential and saved after each page.
- Poor scans and diagrams can still be misread. Compare important text and labels with the original.
- Set PERSONAL_PORT or PERSONAL_DATA_DIR to change the local port or data folder.
- Run npm run test:personal for simulated provider tests. A live Gemini key is needed to verify real output.
