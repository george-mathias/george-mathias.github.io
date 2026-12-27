const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const { marked } = require('marked')

const pastaSaida = process.argv[2] || 'exported'

fs.mkdirSync(pastaSaida, { recursive: true })

const { data, content } = matter(fs.readFileSync('cv.md', 'utf-8'))
const cssHtml = fs.readFileSync('html.css', 'utf-8')

const contatosHtml = [
  data.local,
  data.email,
  data.telefone,
  data.linkedin ? `<a href="${data.linkedin_url || '#'}" target="_blank">${data.linkedin}</a>` : null
].filter(Boolean).join(' &nbsp;|&nbsp; ')

const markdownFormatado = content.replace(
  /^### (.*?) \| (.*)$/gm,
  '<div class="linha"><b>$1</b><span>$2</span></div>\n'
)

const htmlContent = marked.parse(markdownFormatado)
const nomeArquivoPdf = `CV-${(data.nome || 'Curriculo').replace(/\s+/g, '-')}.pdf`

const htmlFinal = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.nome || ''} - ${data.cargo || ''}</title>
  <style>
    ${cssHtml}
  </style>
</head>
<body>
  <div class="top-bar">
    <a href="./cv.pdf" download="${nomeArquivoPdf}" class="btn-download">📄 Descarregar PDF</a>
  </div>
  <header>
    <h1>${data.nome || ''}</h1>
    <h3>${data.cargo || ''}</h3>
    <div class="contact">${contatosHtml}</div>
  </header>
  <main>
    ${htmlContent}
  </main>
</body>
</html>`

const caminhoHtml = path.join(pastaSaida, 'index.html')
fs.writeFileSync(caminhoHtml, htmlFinal, 'utf-8')
console.log(`✅ HTML gerado em: ${caminhoHtml}`)