const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

// Define a pasta pelo terminal (ex: node gerar-html.js docs) ou usa 'dist' como padrão
const pastaSaida = process.argv[2] || 'exported';

// Cria o diretório caso não exista
fs.mkdirSync(pastaSaida, { recursive: true });

const file = fs.readFileSync('cv.md', 'utf-8');
const { data, content } = matter(file);

const renderer = new marked.Renderer();
renderer.heading = function ({ text, depth }) {
  if (depth === 3 && text.includes('|')) {
    const [titulo, periodo] = text.split('|').map(s => s.trim());
    return `
      <div class="entry-header">
        <span class="entry-title">${titulo}</span>
        <span class="entry-date">${periodo}</span>
      </div>`;
  }
  return `<h${depth}>${text}</h${depth}>`;
};

const htmlContent = marked.parse(content, { renderer });

const htmlFinal = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.nome} - ${data.cargo}</title>
  <style>
    body {
      font-family: "Calibri", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.4;
      color: #111111;
      background-color: #ffffff;
      max-width: 850px;
      margin: 0 auto;
      padding: 30px 25px;
    }
    .top-bar {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 15px;
    }
    .btn-download {
      background-color: #111111;
      color: #ffffff;
      text-decoration: none;
      padding: 8px 14px;
      border-radius: 5px;
      font-size: 9.5pt;
      font-weight: 600;
    }
    .btn-download:hover { background-color: #333333; }
    header h1 { font-size: 22pt; margin: 0 0 2px 0; }
    header .role { font-size: 12pt; font-weight: 700; margin: 0 0 4px 0; }
    header .contact { font-size: 10pt; margin-bottom: 14px; }
    header .contact a { color: #111111; text-decoration: none; }
    h2 {
      font-size: 12pt;
      border-bottom: 1.5px solid #000000;
      padding-bottom: 2px;
      margin-top: 18px;
      margin-bottom: 8px;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-top: 10px;
      margin-bottom: 4px;
      font-weight: 700;
    }
    .entry-date {
      font-weight: 400;
      white-space: nowrap;
      margin-left: 16px;
    }
    p { margin: 0 0 6px 0; text-align: justify; }
    ul { margin: 2px 0 8px 0; padding-left: 20px; }
    li { margin-bottom: 3px; text-align: justify; }
    @media (max-width: 600px) {
      .entry-header { flex-direction: column; }
      .entry-date { margin-left: 0; color: #444; font-size: 9.5pt; }
    }
  </style>
</head>
<body>
  <div class="top-bar">
    <a href="./cv.pdf" download="CV-${data.nome.replace(/\s+/g, '-')}.pdf" class="btn-download">📄 Descarregar PDF</a>
  </div>
  <header>
    <h1>${data.nome}</h1>
    <div class="role">${data.cargo}</div>
    <div class="contact">
      ${data.local} &nbsp;|&nbsp; ${data.email} &nbsp;|&nbsp; ${data.telefone} &nbsp;|&nbsp; 
      <a href="${data.linkedin_url}" target="_blank">${data.linkedin}</a>
    </div>
  </header>
  <main>
    ${htmlContent}
  </main>
</body>
</html>`;

const caminhoHtml = path.join(pastaSaida, 'index.html');
fs.writeFileSync(caminhoHtml, htmlFinal, 'utf-8');
console.log(`✅ HTML gerado em: ${caminhoHtml}`);
