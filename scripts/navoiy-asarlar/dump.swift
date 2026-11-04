// Dumps a PDF's text page by page: "@@PAGE n" markers, running headers removed.
import PDFKit
let args = CommandLine.arguments
let doc = PDFDocument(url: URL(fileURLWithPath: args[1]))!
var out = ""
for i in 0..<doc.pageCount {
  let t = doc.page(at: i)?.string ?? ""
  let lines = t.split(separator: "\n", omittingEmptySubsequences: false).filter { line in
    let s = line.trimmingCharacters(in: .whitespaces)
    return !(s.hasPrefix("Алишер Навоий. Мукаммал асарлар") || s.hasPrefix("www.ziyouz.com"))
  }
  out += "@@PAGE \(i + 1)\n" + lines.joined(separator: "\n") + "\n"
}
try! out.write(toFile: args[2], atomically: true, encoding: .utf8)
print(doc.pageCount)
