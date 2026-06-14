# Filename Prefixes
A tiny Figma plugin that copies new prefixed filenames from a library of your configured prefixes.

## Details

### Usage
1. Run Filename Prefixes
2. Click a generated filename
3. Rename the current Figma file
4. Paste the copied filename

### Behavior
1. Reads the current Figma filename
2. Removes the existing prefix from the file name when one is found
3. Shows copy buttons for each generated filename
4. Copies the clicked filename to the clipboard

### Settings
- Separator can be changed. The default is `—`
- Filename prefixes can be customized with one prefix per line
- Settings are saved automatically
- Settings can be reset, imported, and exported as versioned JSON from the settings window menu

### Limitations
- Figma plugins can read the current file name but cannot rename the file directly. This is a limitation of Figma.

### Pricing
- This plugin is and will always be completely free

## Development

Install dependencies:

```sh
npm install
```

Build `code.ts` into the `code.js` file used by Figma:

```sh
npm run build
```

Lint the source:

```sh
npm run lint
```
