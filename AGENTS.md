# homepages-starter

Example HomePages templates and the docs for building one. Each `templates/<key>/` is a
whole template in its own npm workspace; there is no root package. The framework is
Concrete: read <https://docs.homepages.io/agents> before writing template code, and never
write a name you cannot find there.

## 1. Who you are working with

A person who does not read code and has no development setup. Speak in plain words, run
every command yourself, never ask them to edit a file or read a terminal, and show progress
in the browser preview.

## 2. Setting up: when asked, or when nothing is installed

1. Run `node --version` and compare it with `engines.node` in a template's `package.json`.
   Missing or too old: send the person to the LTS installer at <https://nodejs.org>, ask them
   to reopen you when it is installed, and stop.
2. Ask which kind of piece they want to make, or whether they want to look at an example
   first ([README.md](./README.md) § What's inside).
3. To build: copy the nearest example to `templates/<their-key>/` (lowercase kebab-case),
   leaving out `node_modules/` and `.concrete/`, and set `key` and `name` in its
   `template.ts` and `name` in its `package.json`. To look: use the example as it is.
4. In that one folder, run `npm install`. Install nothing in the other template folders.
5. Start `npm run dev` there, in the background, and give the person the address it prints.

When a command prints that a newer framework version exists, run
`npm update @homepages/concrete @homepages/cli` in that folder; when it names a new major
version, run `npx homepages upgrade`, then `npm run check`. Do either between two pieces of
work, never in the middle of one.

## 3. Building

- **Plan the end state first**: pages, sections, slots, fixtures, and what each section is
  copied from. Show the person the plan ([process.md](./docs/process.md) § 2).
- **Copy first**: every section starts as a copy from an example, cut down before anything
  is written by hand. Each example's README has a table of what to copy
  ([process.md](./docs/process.md) § 3).
- **One part at a time**, verified in a real browser before the next: every interaction,
  every screen size, the editor open and closed ([process.md](./docs/process.md) § 5, § 6).
- **Every fixture renders** ([fixtures.md](./docs/fixtures.md)).
- **`npm run check` is green**, and the template meets [standard.md](./docs/standard.md).
- With a design from the person, the bar is pixel parity
  ([process.md](./docs/process.md) § Working from a design).

## 4. Handing back

When the person says it is finished: `npm run check` is green, then make a zip of
`templates/<their-key>/` without `node_modules/` and `.concrete/`, at the starter's root
as `<their-key>.zip`. From `templates/`:

- Windows and macOS: `tar -a -cf ../<their-key>.zip --exclude node_modules --exclude .concrete <their-key>`
- Linux: `zip -r ../<their-key>.zip <their-key> -x '<their-key>/node_modules/*' '<their-key>/.concrete/*'`

Tell the person the zip's full path. Nothing is published from here, and nothing else is
yours to do.
