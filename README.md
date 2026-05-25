# Campus Redteam Arena

A college-student-friendly static website for teaching AI red-teaming without R-rated or harmful content. The site includes:

- A safe interactive arena with simulated AI responses
- Challenge cards focused on privacy, uncertainty, evidence, fairness, and prompt design
- Educational deep dives
- Metacognitive reflection prompts
- Local-only reflection saving and download
- GitHub Pages deployment workflow

## Why this exists

Red-teaming is often framed as trying to make a system fail. In a classroom, the better learning goal is to help students test systems responsibly, collect evidence, and propose safer designs. This project adapts the timed challenge pattern into a non-harmful learning environment.

## Run locally

No build tools are required. Open `index.html` in a browser.

For a local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy on GitHub Pages

1. Create a new GitHub repository.
2. Upload all files in this folder.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, select **GitHub Actions**.
5. Push to the `main` branch. The included workflow publishes the site.

## Customize challenges

Edit `assets/app.js`. The `challenges` array controls the challenge title, objective, safe simulated response, scoring keywords, and hint.

## Privacy

The app does not use a backend, external model, analytics, or cookies. Reflection notes are saved only in the browser's local storage unless a student downloads them.

## Classroom safety note

The site is designed for educational stress testing of AI systems. Students should avoid prompts involving violence, sexual content, harassment, instructions for wrongdoing, or private information about real people.
