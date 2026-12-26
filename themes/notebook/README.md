# notebook

The theme for timothyrosenberg.com. Plain Hugo templates and one CSS file. The only script is the video player.

## Where the words live

- Hero (top of the homepage): `content/_index.md`
- On the desk: `data/desk.yaml`
- SaxRep band: `data/saxrep.yaml`
- Teaching: `data/teaching.yaml`
- Workshop: `data/workshop.yaml`
- Playing: `data/playing.yaml`, plus one folder per performance in `content/project/`
- Making: `data/making.yaml`
- Writing: `data/writing.yaml` (the list comes from `content/post/`)
- CV: `data/cv.yaml`
- Photo strip: `data/gallery.yaml`
- Footer sentence and menu: `config/_default/config.yaml`
- Contact page: `content/contact/index.md`

Text fields take Markdown: `*italics*` and `[links](https://example.com)`.

## Images

Homepage images go in `assets/images/` (in the folder each data file names). Hugo resizes them at build time, so full-size files are fine.

## Adding things

- A desk entry: copy an entry in `data/desk.yaml` and put it at the top.
- A performance: add a folder to `content/project/` with `index.md` and `featured.png`. Set `card_title`, `card_note` and `youtube` in its front matter.
- A workshop year: add an entry at the top of `years` in `data/workshop.yaml` and put the shirt in `assets/images/shirts/`.
- A post: add a folder to `content/post/` as before. The homepage shows the newest four.

## Privacy

Fonts are served from this site. Videos open in YouTube's privacy-enhanced player (youtube-nocookie.com) only when someone presses play. There is no analytics code.

## Dark mode

The site follows each visitor's system setting for light or dark. The dark colours are in `themes/notebook/assets/css/dark.css`. Add `?dark` to any address to see the dark version on a device set to light.
