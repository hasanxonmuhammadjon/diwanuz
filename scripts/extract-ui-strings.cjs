// Lists every interface string in the source so it can be translated: JSX text,
// user-facing attributes, labelled data fields and API error messages.
//   node scripts/extract-ui-strings.cjs > strings.json
const ts = require("typescript");
const fs = require("fs");
const path = require("path");

const ROOTS = ["src/app", "src/components", "src/content/site.ts", "src/content/taxonomy.ts", "src/lib/api-utils.ts", "src/lib/auth.ts"];
const ATTRS = new Set(["placeholder", "aria-label", "title", "alt", "subtitle", "label", "text"]);
const PROPS = new Set(["label", "title", "text", "mood", "t", "d", "cta", "note", "name", "span", "message", "error", "branch"]);
const out = new Set();

const files = [];
const walk = (p) => {
  if (fs.statSync(p).isDirectory()) fs.readdirSync(p).forEach((f) => walk(path.join(p, f)));
  else if (/\.tsx?$/.test(p) && !/\.test\./.test(p)) files.push(p);
};
ROOTS.forEach(walk);

const useful = (s) => /\p{L}{2}/u.test(s) && !/^[a-z-]+(:[a-z-]+)?$/.test(s.trim()) && !/^\/|^https?:|^[\w-]+\/|\$\{|^@|^--|className|^\[/.test(s.trim()) && !/^[a-z0-9-]+( [a-z0-9:/.!\[\]-]+)+$/.test(s.trim());
const add = (s) => {
  const v = s.replace(/\s+/g, " ").trim();
  if (useful(v)) out.add(v);
};
const tmpl = (n) => n.head.text + n.templateSpans.map((sp) => "{n}" + sp.literal.text).join("");

for (const file of files) {
  const src = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (n) => {
    if (ts.isJsxText(n)) add(n.text);
    if (ts.isJsxAttribute(n) && n.initializer && ATTRS.has(n.name.getText())) {
      const i = n.initializer;
      if (ts.isStringLiteral(i)) add(i.text);
      if (ts.isJsxExpression(i) && i.expression) {
        const e = i.expression;
        if (ts.isStringLiteralLike(e)) add(e.text);
        if (ts.isTemplateExpression(e)) add(tmpl(e));
        if (ts.isConditionalExpression(e)) [e.whenTrue, e.whenFalse].forEach((b) => ts.isStringLiteralLike(b) && add(b.text));
      }
    }
    if (ts.isJsxExpression(n) && n.expression) {
      const e = n.expression;
      if (ts.isStringLiteralLike(e)) add(e.text);
      if (ts.isTemplateExpression(e)) add(tmpl(e));
      if (ts.isConditionalExpression(e)) [e.whenTrue, e.whenFalse].forEach((b) => { if (ts.isStringLiteralLike(b)) add(b.text); else if (ts.isTemplateExpression(b)) add(tmpl(b)); });
      if (ts.isBinaryExpression(e) && ts.isStringLiteralLike(e.right)) add(e.right.text);
    }
    if (ts.isPropertyAssignment(n) && PROPS.has(n.name.getText()) && ts.isStringLiteralLike(n.initializer)) add(n.initializer.text);
    if (ts.isCallExpression(n) && /jsonError|setError|setMsg/.test(n.expression.getText())) n.arguments.forEach((a) => ts.isStringLiteralLike(a) && add(a.text));
    if (ts.isArrayLiteralExpression(n) && n.elements.length >= 2 && n.elements.every(ts.isStringLiteralLike)) n.elements.forEach((e) => { if (/[\s']/.test(e.text)) add(e.text); });
    ts.forEachChild(n, visit);
  };
  visit(src);
}
console.log(JSON.stringify([...out].sort(), null, 0));
