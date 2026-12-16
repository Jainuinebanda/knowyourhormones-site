# Notes for Claude Code

Static site for www.knowyourhormones.in by Dr Rohil Jain. Plain HTML and CSS, no build step. Read README.md first for the layout.

## Rules
- Keep clinical text, numbers, sources and safety warnings exactly as written. Do not add clinical facts.
- Every page frame (`index.html`) carries the Google Analytics tag G-XQJ1GRNYVY. Keep it on new pages.
- Links are relative (`../`), so the site works both at the github.io address and on the domain.
- Tool and note pages: `index.html` is the frame, `embed.html` is the tool shown in an iframe. To add a tool, copy `templates/new-page`.
- Infographics: original goes in `assets/img/full/`, a copy at most 900 x 1400 px (WebP) in `assets/img/web/` with the same name. Large PNGs are saved as WebP at most 2400 px. Gallery pages are under `infographics/`.
- After adding a page, add a card on its section page and its address in `sitemap.xml`.
- The repo is private. Making it public, turning on GitHub Pages and changing the GoDaddy www record are Rohil's calls.

## Going live (when Rohil says yes)
1. Make the repo public, then Settings > Pages: deploy from branch `main`, folder `/ (root)`.
2. Check https://jainuinebanda.github.io/knowyourhormones-site/
3. Domain: add a `CNAME` file containing `www.knowyourhormones.in`, set the custom domain in Settings > Pages, then at GoDaddy change only the `www` CNAME from `ghs.googlehosted.com` to `jainuinebanda.github.io`. Leave MX, email, DKIM and TXT records and the bare-domain forward as they are. Turn on Enforce HTTPS once the certificate is ready.

## Infographics still in Drive ("KYH infographics" folder), not yet on the site
Williams Ch15: PCOS Clinical Picture and Follicular Fate; Gonadotrophs and the GnRH Receptor; Germ Cells Migration Numbers Meiosis; Functional Hypothalamic Amenorrhoea; Follicle Stages Granulosa and Theca; Fibroids Diagnosis and Treatment Ladder; Endometriosis Three Clinical Forms; Endometriosis Diagnosis and Treatment Algorithm; Endometriosis Definition and Recognition; Chronic Anovulation Classification Map; Anovulatory Uterine Bleeding Definition; Androgen Excess Causes and 17-OHP Algorithm; Androgen Excess Bedside Recognition. These go on `infographics/female-reproductive/`.
Others: Serum Testosterone Reference Centiles; Primary Amenorrhea Algorithm; Macroprolactin; De Novo Lipogenesis Pathway; AGP-like Glucose Profile Chart; Vitamin D slides (synthesis, general overview, cutaneous synthesis), Vitamin D Reference Poster; Osteomalacia Pathogenesis; Nutritional Rickets; Hypercalcemia Syndromes Mnemonics; GIOP initial approach and yearly reassessment; HYPOPHOS OSTEO; fgf23; dhealth; vida; champ; Cushing screening cut-offs, diagnostic algorithm and drugs comparison; ARR adjust-first, eight-step flowchart and antihypertensives effect; Skeletal Muscle and Liver insulin action figures; Azithromycin graphical abstract; Supplemental Figure 1 cortisol.
Check before adding: Calcium Metabolism Pathway, Calcitonin Synthesis, Mineral Ions Quick Reference and Congenital Multisystem Syndromes may be the same as bone-5, bone-6, infographic-8 and bone-9 already on the site.
Third-party images (journal tables, Nelson textbook algorithm, Verywell and Inpatient Diabetes Training pictures) were left off on purpose: they belong to other publishers.

## Quick access page
clinical-tools/quick-access/index.html shows tools by mode: OPD, research, student and full access. Each tool is one `<a class="card qa" data-m="...">` card inside its system's section. `data-m` lists the modes it shows in, separated by spaces (opd, research, student), and always ends with full. `data-n` is the lower-case name the search box matches. To add a new tool, add its card to the right section and list it on clinical-tools/index.html too.

## What's new list
The home page "What's new" strip and the /whats-new/ page read `assets/whats-new.json`. A GitHub Action (`.github/workflows/whats-new.yml`) rebuilds that file from the git history with `scripts/whats_new.py` after every push to main, so you never edit it by hand. New pages (a new folder with `index.html`) show as New, new infographic images show on their gallery, and edits to a page show as Updated. A commit that changes more than 8 pages at once (a design change) is not listed. Cards that link to something new in the last 21 days get a small badge. To see the list before pushing, run `python3 scripts/whats_new.py`.
