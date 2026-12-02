# 200 W Portable Power Station

An educational React, Vite, TypeScript and GSAP website about a proposed portable power station. The latest technical report is included as an editable DOCX and as a PDF used by the website.

## Website

GitHub Actions builds and deploys the website to GitHub Pages whenever `main` changes. The workflow uses Node.js 22 and `npm ci`.

For local development, run `npm ci` and then `npm run dev` from `website/`. To produce a local build, run `npm run build` there.

## Technical report

- Editable report: `report/Power_Station_Technical_Report.docx`
- Final PDF: `report/Power_Station_Technical_Report.pdf`
- The website serves the PDF from `website/public/technical-report.pdf` and links it in its “Engineering, in detail” section.

The public repository contains the current website, final report, and `knowledge/specifications.json`, which the site imports to render its engineering values. Original source documents, research materials, and drafts remain outside the repository.
