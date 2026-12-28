# StudyNest Personal

A separate local website for personal study. It renders each PDF page as an image and reads it with a local Ollama vision model. Notes, the original PDF, progress and quiz results are saved in work/personal. Transcription and generated explanations are shown separately. Unreadable regions are flagged for review.

## Run on Windows

1. Install Node.js 24 and [Ollama](https://ollama.com/download).
2. In a terminal run ollama pull gemma3:4b. Keep Ollama running.
3. Open a terminal in the repository folder and run:

~~~powershell
npm ci
npm run personal
~~~

4. Open http://127.0.0.1:3001. Select a PDF and choose Vision model से नोट्स बनाएँ. Use Resume if processing stops.

The model download is about 3.4 GB. Processing speed depends on your computer's RAM and GPU. Set PERSONAL_VISION_MODEL to another installed vision model if desired. The default Ollama address is http://127.0.0.1:11434. Set PERSONAL_PORT or PERSONAL_DATA_DIR to change the local port or data folder.

## Notes

- This personal server runs on the local computer. The existing Render web service remains unchanged.
- This app uses local Ollama and does not require a Gemini API key. Google's Gemini API terms describe the API as intended for professional or business purposes and exclude use directed at or likely accessed by under-18s. For manual personal use, the Gemini app is a separate option.
- Poor scans, formulas and diagrams can still be misread. Compare the transcription and labels with the original PDF.
- A PDF can be at most 100 MB and 1,000 pages. Each page is processed in order and saved after completion.
- Run npm run test:personal for tests using a simulated local vision response.

References
https://docs.ollama.com/capabilities/vision
https://docs.ollama.com/capabilities/structured-outputs
https://ollama.com/library/gemma3
https://aistudio.google.com/docs/terms
