# Study lab

A daily study site for Materials Science (EML 3234), Numerical Methods (EGN 3454) and Differential Equations (MAP 2302).

**Site:** https://cloud-byte1.github.io/study-lab/

Each topic has five steps: Watch, Learn, Read, Practice, Prove it. Reviews come back after 1, 3, 7, 16 and 35 days, or sooner before an exam.

## Change something

Edit the files in `src/`, then:

```bash
node check.js && node check2.js   # checks every question, equation and diagram
node build.js   # writes index.html (website) and claude.html (version for Claude)
```

| File | What it holds |
|---|---|
| `src/mat.js`, `src/num.js`, `src/ode.js` | Lessons, worked examples, questions |
| `src/book.js` | Lessons by textbook section, and full problems |
| `src/media.js` | Lecture videos, readings, path sections |
| `src/viz.js` | Diagrams |
| `src/engine.js` | Questions, mastery, spacing, AI prompts |
| `src/views.js`, `src/style.css` | Screens and design |
| `src/web.js` | Gemini, speech and book storage for the website |

## Privacy

There is no server. Progress, the Gemini key and any PDF you add stay in your browser. Never commit a key or a copyrighted textbook to this repo, because it is public.

## Credits

- `books/notes-on-diffy-qs.pdf`: *Notes on Diffy Qs* by Jiří Lebl, version 6.12, dual licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This is an **unofficial rebuild**: compiled from the [source](https://github.com/jirilebl/diffyqs) with different fonts and link styling, plus a notice on the copyright page. The official version is at [jirka.org/diffyqs](https://www.jirka.org/diffyqs/).
- `vendor/`: [KaTeX](https://katex.org) (MIT) and [PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0).
- Lectures are embedded from YouTube and belong to their creators.
