# StudyNest website prompt

Build a responsive study website called StudyNest for students in classes 1–12, with a strong focus on Class 10 MP Board and CBSE.

Students should be able to create an account, upload a PDF of typed or scanned notes, and see progress immediately. Read text using PDF.js and use English/Hindi OCR for scans. Split large uploads into small ordered parts in a browser worker. Start processing each received part immediately. Show summaries and topic-specific MCQs as soon as they are ready. Keep page numbers and cover the source topics, formulas and definitions without inventing facts. Generate four distinct options, a correct answer and an explanation for each question.

Provide timed topic tests, marks for correct, wrong and unanswered answers, optional negative marking, and a results page. Record changes of tab visibility as practice activity. Save documents, progress, attempts and activity in Supabase PostgreSQL so students can return later. Include an admin report with student scores and activity.

Use a lightweight, readable teal and green study theme, Hindi/English labels, responsive layouts and accessible controls. Keep the interface responsive during processing. Limit background work, checkpoint progress, and offer resume when processing or uploading stops. Support Render deployment with a health endpoint and free-service limitations documented.

Use Mailjet SMTP through Supabase Auth for confirmation emails. Support optional Cloudflare Workers AI and an explicitly configured Ollama server, with bounded parallel requests and a local extraction fallback. Explain provider quotas and costs. Do not use providers whose terms prohibit this audience. Never promise unlimited usage or guaranteed response times.

Include setup instructions, environment variable examples, tests and deployment steps. Keep credentials out of the repository.
