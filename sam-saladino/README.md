# Sam Saladino · Portfolio

Portfolio for graphic designer Sam Saladino. Static HTML, CSS, JavaScript and local assets. No build process or external requests.

## Review the project

Serve the repository root locally and visit [the homepage](http://127.0.0.1:8080/sam-saladino/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

1. Scroll the homepage slowly. The Toss poster leaves the pile, stands up flat, then settles into the bus shelter.
2. Choose "See the project" to open the Toss case study. Its mark pulls back from close up to the whole lockup.
3. Turn on Reduce Motion and reload. Both pages show the same pictures in order, without the scroll movement.

## Page map

| File | Page |
| --- | --- |
| index.html | Opening and selected work |
| cases/toss.html | Toss Fashion Trends |

## Implementation

- All work shown is Sam's. The Toss and Saladino marks and repeats are taken from his own vector files. The flat poster is straightened from his bus shelter picture, and `shelter-empty` is that picture with a blank panel, used only while the poster is on its way.
- `stage.js` moves the poster's four corners between three poses. If the shelter picture changes, update `PANEL` with the new corner positions in source pixels.
- Images are web size. Originals stay outside this repository.
- Both pages carry a noindex tag and nothing links to them.
- Anybody, Abril Fatface and Instrument Sans are self-hosted under the SIL Open Font License.
