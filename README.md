# HomePages starter

Everything you need to build a template for [HomePages](https://homepages.io), the platform
that turns a property's photos and details into finished marketing: websites, social posts,
brochures, documents. You describe what you want; a coding agent builds it here, and you
watch it take shape in your browser. You never need to read or write code.

## Getting started

1. **Install Node.js.** Download the LTS installer from [nodejs.org](https://nodejs.org) and
   run it with the default choices. This is the one thing your agent cannot install for you.
2. **Install a coding agent.** [Claude Code](https://claude.com/claude-code) works well; any
   coding agent that reads an `AGENTS.md` file works too.
3. **Download this starter.** On this page, click **Code**, then **Download ZIP**. Unzip it,
   and open the unzipped folder in your agent.
4. **Say "set me up".**

Your agent checks your computer, installs what an example needs, starts a preview and tells
you which address to open in your browser. From then on you just talk to it.

## Three things you will notice

- **The first setup takes a few minutes** and about 250 MB of downloads. Later starts are quick.
- **The first preview of an image, brochure or document template** quietly downloads a
  browser it uses to make images and PDFs (about 650 MB). Websites never need it.
- **The maps need an internet connection.**

None of these is a fault; let them finish.

## Talking to your agent

- **To look around:** "Show me the website example." "Show me the carousel." "Show me the brochure."
  "Show me the offering document."
- **To start your own:** say what you want to make and what it should feel like, for example
  "I want a website for a single luxury home, dark and elegant" or "A five-slide Instagram
  carousel for open houses". Share a design (an image, a PDF, a link) if you have one.
- **While it works:** look at each part in the preview and say what to change.
- **When you are done:** say "it's finished, package it up". Your agent checks the template
  and makes a zip file of it, and tells you where the zip is. Send that zip back to us the
  way we agreed.

## What's inside

Four finished templates, each a working example your agent copies from:

| Example | What it is | Copy from |
|---|---|---|
| `templates/essential-website` | A building's website: available residences with floor plans, gallery, tours, amenities, neighborhood map, team and a contact form | its README's *What to copy* |
| `templates/classic-carousel` | A ten-slide Instagram carousel at 1080×1350 | its README's *What to borrow* |
| `templates/classic-brochure` | A folded print brochure, three panels a side (roll fold), printed as a PDF | its README's *What to copy* |
| `templates/classic-offering` | A multi-page offering document for a commercial or multifamily property, printed as a letter landscape PDF | its README's *What to copy* |

Your own template becomes a new folder beside them, under `templates/`. That folder is all
you send back.

How a template is built, and what a finished one looks like, is in `docs/`; your agent reads
it, you do not have to. The examples, the docs and this starter may be used and changed only
to build templates for HomePages ([LICENSE](./LICENSE)).
