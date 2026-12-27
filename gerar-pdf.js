const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { mdToPdf } = require('md-to-pdf');

// Define a pasta pelo terminal (ex: node gerar-pdf.js docs) ou usa 'dist' como padrão
const pastaSaida = process.argv[2] || 'exported';

async function criarPDF() {
  // Cria o diretório caso não exista
  fs.mkdirSync(pastaSaida, { recursive: true });

  const { data, content } = matter(fs.readFileSync('cv.md', 'utf-8'));

  const markdownCompleto = `
# ${data.nome}
### ${data.cargo}
${data.local} | ${data.email} | ${data.telefone} | [${data.linkedin}](${data.linkedin_url})

${content.replace(/^### (.*?) \| (.*)$/gm, '<div class="linha"><b>$1</b><span>$2</span></div>')}
`;

  const caminhoPdf = path.join(pastaSaida, 'cv.pdf');

  await mdToPdf(
    { content: markdownCompleto },
    {
      dest: caminhoPdf,
      stylesheet: 'pdf.css',
      pdf_options: { format: 'A4', margin: '12mm 14mm' }
    }
  );

  console.log(`✅ PDF gerado em: ${caminhoPdf}`);
}

criarPDF();