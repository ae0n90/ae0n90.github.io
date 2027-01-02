# Xiaoshi Zhou Academic Homepage

This is a lightweight static personal academic website for GitHub Pages.

Public site: <https://900112.xyz/>

The project is intentionally kept in its own folder:

```text
academic-homepage/
```

## Content Sources

- CAU faculty profile: <https://faculty.cau.edu.cn/zxs101/>
- Local Zotero library search results for `Xiaoshi Zhou` and `周晓时`

The publication page does not display Zotero item keys. It uses the local Zotero
records only to check DOI and stable web links.

## Local Preview

```bash
cd academic-homepage
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Main Files

- `index.html`: homepage
- `about/index.html`: biography, contact, education and appointments
- `research/index.html`: research themes
- `publications/index.html`: selected publications
- `reports/index.html`: 数据与报告
- `reports/grain-cost-returns/`: interactive report on grain production costs and returns (generated file, no data downloads)
- `reports/cotton-cost-returns/`: interactive report on cotton production costs and returns (generated file, no data downloads); shares `assets/css/grain-cost-returns.css`
- `reports/feed-grain/`: interactive report on feed grain demand and the soybean gap (generated file, no data downloads); charts in `assets/js/feed-grain.js`, ECharts 5.5.1 in `assets/vendor/echarts/`
- `reports/sheep-industry/`: interactive report on the sheep and mutton industry (generated file, no data downloads); charts in `assets/js/sheep-industry.js`, shares the vendored ECharts
- `teaching/index.html`: courses, course materials, student learning tools, and advising
- `agpolicy/`: 《农业政策概论》 HTML lecture decks
- `methods/index.html`: 方法与笔记, including econometrics notes and the structural estimation tutorial
- `metrics/first-stage-f/`: first essay in Chinese; `metrics/first-stage-f/en/` is the English version. Math uses self-hosted KaTeX in `assets/vendor/katex/`
- `metrics/good-and-bad-controls/`: second essay in Chinese; `metrics/good-and-bad-controls/en/` is the English version. Path diagrams are drawn by `assets/js/path-diagrams.js`, with stacked SVG fallbacks in `assets/images/metrics/`
- `metrics/en/`: English notes index
- `learning/structural-estimation/`: seven-module structural estimation course
- `cv/index.html`: CV and external profile links
- Old URLs `/learning/`, `/learning/grain-cost-returns/`, `/learning/cotton-cost-returns/`, `/metrics/`, and `/resources/` redirect to the new Reports and Methods pages
- `assets/css/site.css`: site design. One warm-paper palette and type scale shared by every page family; the Reports and Methods indexes use the same `.page` frame, `.pub-section` rows, and `.entry-list` entries
- `assets/js/ui.js`: optional page behaviours (essay reading progress, back-to-top, section reveal, current section in `.page-toc`); respects `prefers-reduced-motion`
- Homepage "Recent" list: built by `assets/js/site.js` from items on the Research and Publications pages that carry a `data-date="YYYY-MM-DD"` attribute; items drop off automatically after three months
- `assets/fonts/`: self-hosted Source Serif 4 (SIL OFL 1.1), so no external font host is needed in mainland China

## GitHub Pages Deployment

1. Create a GitHub repository named `<github-username>.github.io`.
2. Put the contents of `academic-homepage/` at the repository root.
3. Commit and push to the `main` branch.
4. In GitHub, open `Settings -> Pages`.
5. Set the source to `GitHub Actions`.
6. The workflow in `.github/workflows/pages.yml` will publish the static site.

To add a PDF CV later, put it at `assets/files/cv.pdf` and change the main
button in `cv/index.html` from the email link to `../assets/files/cv.pdf`.
