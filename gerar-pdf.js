const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const { mdToPdf } = require('md-to-pdf')

// Define a pasta pelo terminal (ex: node gerar-pdf.js docs) ou usa 'exported' como padrão
const pastaSaida = process.argv[2] || 'exported'

async function criarPDF() {
    // Cria o diretório caso não exista
    fs.mkdirSync(pastaSaida, { recursive: true })

    const { data, content } = matter(fs.readFileSync('cv.md', 'utf-8'))

    // Filtra apenas os contactos que não estão vazios/null
    const contatos = [
        data.local,
        data.email,
        data.telefone,
        data.linkedin ? `[${data.linkedin}](${data.linkedin_url || '#'})` : null
    ].filter(Boolean).join(' | ')

    const markdownCompleto = `
# ${data.nome || ''}
### ${data.cargo || ''}
${contatos}

${content.replace(/^### (.*?) \| (.*)$/gm, '<div class="linha"><b>$1</b><span>$2</span></div>')}
`

    const caminhoPdf = path.join(pastaSaida, 'cv.pdf')

    await mdToPdf(
        { content: markdownCompleto },
        {
            dest: caminhoPdf,
            stylesheet: 'pdf.css',
            pdf_options: {
                format: 'A4', margin: {
                    top: '8mm',
                    right: '8mm',
                    bottom: '8mm',
                    left: '10mm'
                }
            }
        }
    )

    console.log(`✅ PDF gerado em: ${caminhoPdf}`)
}

criarPDF()
