// Puts the real page into jsdom before each test file, because some modules
// look up their elements as soon as they are imported
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const html = readFileSync(join(__dirname, "..", "index.html"), "utf8");
document.documentElement.innerHTML = html
  .replace(/^[\s\S]*?<html[^>]*>/i, "")
  .replace(/<\/html>\s*$/i, "");
