# Know Your Hormones website

This is the code for www.knowyourhormones.in by Dr Rohil Jain (@thesugardoc).
Every page uses the same header, menu, blue title band and footer, so the site looks the same everywhere.

## How the files are laid out

- Each page is a folder, named the same as its web address. For example `notes/electrolytes/hyponatremia/` is www.knowyourhormones.in/notes/electrolytes/hyponatremia.
- Inside a page folder:
  - `index.html` is the frame: title, menu, breadcrumbs, footer and the Google Analytics tag. You rarely need to touch it.
  - `embed.html` is the content: your notes, calculator or pathway as one HTML file, exactly like the code you pasted into a Google Sites embed box.
- `assets/site.css` holds the shared design (colours, fonts, cards). Change it once and every page follows.
- `assets/img/` holds the infographics: `full/` are the originals, `web/` are smaller copies used on the gallery pages.
- Section pages such as `notes/index.html` and `clinical-tools/index.html` list the pages in that section as cards.

## Change a page

1. Open the page folder on GitHub and click `embed.html`.
2. Click the pencil (Edit), make your change, then click **Commit changes**.
3. The live site updates in about a minute.

## Add a new page

1. Copy the folder `templates/new-page` to where the page should live, for example `notes/thyroid/new-topic/`.
   On GitHub: open `templates/new-page/index.html`, copy its text, then use **Add file > Create new file** and type the new path, such as `notes/thyroid/new-topic/index.html`, and paste. Do the same for `embed.html`.
2. In the new `index.html`, replace `New page title` (it appears three times) with the real title, and fix the breadcrumb links if the page sits in another section.
3. Replace the whole of `embed.html` with your page's HTML.
4. Add a card for it on the section page (for example `notes/thyroid/index.html`): copy an existing `<a class="card" ...>` line and change the link and the title.
5. Add the new address to `sitemap.xml` so Google finds it.

Pages two folders deep (like `notes/new-topic/`) can use the template as it is. For a page three folders deep, add one more `../` to each link that starts with `../../` in `index.html`.

## Add an infographic

1. Upload the picture to `assets/img/full/`.
2. On the gallery page (for example `infographics/thyroid/index.html`), copy one `<figure class="shot">` block and change the file name and caption.

## Analytics

Every page frame carries the Google Analytics tag G-XQJ1GRNYVY, so visits show in the same GA4 property as before.
