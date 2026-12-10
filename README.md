# Gráfica Kriar

Site da Gráfica Kriar, em São Luís (MA). O cliente pode conhecer os serviços, consultar produtos e preços, simular a impressão de um PDF e montar um pedido para atendimento pelo WhatsApp.

[Acessar o site](https://www.graficakriar.com.br/)

## Aparência na Pesquisa Google

A abertura da página inicial destaca a localização em São Luís (MA), os serviços e o botão de orçamento. A seção de serviços aparece antes da vitrine de produtos. Cada serviço reúne imagem, descrição e ação em uma linha, com duas colunas nas telas largas. A seção usa as mesmas fotos da vitrine **Produtos da Kriar**. A página inicial usa o título “Grafica Kriar | Impressões e brindes” e uma descrição que menciona os serviços em São Luís. O nome do site é configurado pelos dados estruturados `WebSite`, e o favicon quadrado fica em `dist/assets/favicon-kriar.png`. Após publicar mudanças nesses dados, solicite nova indexação da página inicial pelo Google Search Console.

## Páginas do site

| Página | O que o cliente encontra |
| --- | --- |
| [Início](https://www.graficakriar.com.br/) | Carrossel de produtos, serviços, chamada para o catálogo, etapas de atendimento, perguntas frequentes e formulário de orçamento. |
| [Catálogo](https://www.graficakriar.com.br/catalogo.html) | Categorias e produtos expansíveis, especificações, tabelas de preços, condições por produto e atalhos para pedir orçamento ou abrir o simulador. |
| [Simulador de impressões](https://www.graficakriar.com.br/analisador.html) | Análise de PDF no navegador e estimativa do preço por exemplar e da tiragem. |
| [Quem somos](https://www.graficakriar.com.br/sobre.html) | Apresentação da gráfica, localização em São Luís com Google Maps e atendimento a empresas, escolas, eventos e famílias. |
| [Política de privacidade](https://www.graficakriar.com.br/privacidade.html) | Responsável pelo tratamento, dados do orçamento, finalidades, serviços externos, conservação e direitos do titular. |

## Serviços e orçamento

O primeiro cartão de serviços destaca **impressão e xerox** em São Luís, com impressão de documentos em preto e branco ou colorido. A página inicial também apresenta **impressos e xerox**, **brindes personalizados**, **livros e revistas** e **impressão 3D**. A seção *Como funciona* explica como escolher o produto, acertar os detalhes e aprovar a arte e o orçamento. As perguntas frequentes abordam arte pronta, envio de arquivos, pagamento, entrega e retirada.

Ao pedir orçamento pelo catálogo, o formulário recebe o produto e o serviço correspondente. O cliente informa nome, quantidade, prazo, medidas, situação da arte, forma de recebimento e detalhes do pedido. O site organiza essas informações em uma mensagem para WhatsApp. Também é possível copiar ou baixar o pedido.

## Produtos do catálogo

O catálogo está disponível pelo menu e pelo botão **Ver catálogo** na página inicial. Nos detalhes de cada produto, o botão amarelo **Pedir orçamento** abre o formulário. A página do catálogo também faz parte do sitemap.

| Categoria | Produtos |
| --- | --- |
| Impressão e acabamento | Impressão em papel comum e em papéis especiais, impressão de fotos, encadernação espiral e plastificação. |
| Papelaria comercial | Cartões de visita, tags, panfletos e flyers, pastas com orelha, receituários, livretos e cartilhas, carteiras de vacinação e cartões de agradecimento. |
| Blocos e talões | Blocos e talões, blocos de rifas. |
| Identificação | Crachás personalizados e credenciais. |
| Brindes personalizados | Bottons e broches, canecas, marca-páginas e ímãs de geladeira. |
| Cardápios | Cardápios plastificados e em PVC. |
| Papelaria personalizada | Cadernos de capa dura, agendas, blocos e cadernetas, etiquetas escolares. |
| Calendários | De parede, de parede grandes, de destaque, de mesa triangulares, de mesa Wire-O e ímãs com calendário. |

## Simulador de impressões

1. Selecione ou arraste um PDF de até 100 MiB e 500 páginas.
2. Escolha a impressora (Canon ou Epson), o papel (A4 ou A3), o modo de cor, os lados da impressão e a quantidade de exemplares.
3. Clique em **Simular impressão**. A página rola até a barra de progresso e permite cancelar a análise.
4. Consulte a quantidade de páginas em cada categoria de índice visual (5%, 20%, 50% e 100%), as folhas por exemplar, o preço unitário e o total estimado.

| Modo de cor | Como o simulador estima o preço |
| --- | --- |
| Colorida | Aplica a tabela colorida ao PDF inteiro. A média das categorias de todas as páginas define a faixa de cobertura. A faixa de tiragem muda a partir de 100 exemplares. |
| Preto e branco | Usa o preço por folha física de texto comum em sulfite, conforme impressora, formato, lados e tiragem. As faixas são de 1 a 100 e de 101 exemplares em diante. A faixa de 50% de margem também vale acima de 1.000 exemplares, inclusive para as folhas P&B do modo misto. |
| Mista | Detecta cor por página. Na impressão só frente, a faixa colorida usa a média das categorias das páginas com cor. Em frente e verso, basta uma face ter cor para a folha entrar na tabela colorida, e a faixa é calculada pelo índice visual médio das folhas coloridas. Folhas inteiramente P&B usam a tabela P&B. |

Em frente e verso, se o PDF tiver um número ímpar de páginas, a última folha de cada exemplar usa a tarifa de frente. Por exemplo, um PDF de dez páginas com apenas a capa colorida gera uma folha colorida e quatro P&B por exemplar no modo misto.

O PDF.js processa o arquivo no navegador. Capa, acabamento, preparação e taxas de venda são calculados à parte.

## Identidade visual e navegação

O site usa fundo escuro, as cores ciano, magenta e amarelo da marca, componentes sem bordas e indicadores de foco para navegação por teclado. O cabeçalho oferece acesso ao catálogo, serviços, etapas do pedido, apresentação da gráfica e orçamento. Os atalhos de contato incluem WhatsApp, Instagram e Google Maps.

## Executar no Windows

Com Node.js e npm instalados, abra a pasta que contém `package.json` no VS Code. No terminal PowerShell, execute:

```powershell
npm.cmd ci
npm.cmd run preview
```

O preview compila o projeto e serve a pasta `dist/`. Abra [a página inicial local](http://127.0.0.1:4173/). Para encerrar o servidor, pressione **Ctrl + C**.

| Comando | Função |
| --- | --- |
| `npm.cmd test` | Executa os testes do simulador. |
| `npm.cmd run watch:css` | Recompila o CSS conforme o arquivo de estilos é editado. |
| `npm.cmd run build` | Gera o CSS minificado e copia PDF.js e seus recursos para o diretório publicado. |

## Onde editar

| Arquivos | Conteúdo |
| --- | --- |
| `dist/index.html`, `dist/app.js`, `dist/faq.js` | Página inicial, interações, orçamento e perguntas frequentes. |
| `dist/catalogo.html`, `dist/catalogo.js` | Página do catálogo e comportamento dos painéis expansíveis. |
| `src/catalog-sections.json`, `scripts/render-catalog.py` | Dados e geração dos painéis de produtos. Após editar o JSON, rode `py scripts/render-catalog.py` na raiz e confira as mudanças em `dist/catalogo.html`. Os cinco serviços de impressão e acabamento são mantidos diretamente no HTML. |
| `dist/analisador.html`, `dist/analisador/` | Interface, estilos e módulos do simulador. As tabelas de preços ficam em `js/pricing-tables.js` dentro dessa pasta. |
| `dist/sobre.html`, `dist/privacidade.html` | Conteúdo institucional, localização e política de privacidade. |
| `dist/contacts.js`, `dist/site-info.js` | Contatos e informações compartilhadas do site. |
| `dist/assets/` | Logotipo, símbolos, fotos de produtos e imagens do carrossel e dos serviços. |
| `src/input.css` | Estilos globais e entrada do Tailwind CSS. O build gera `dist/style.css`. |
| `test/analisador.test.js` | Testes de classificação e cálculo de preços. |

## Publicação

### Medição de visitas

O Google Analytics 4 é ativado nas páginas públicas depois do aceite em “Medição de visitas”. A escolha pode ser alterada em “Preferências de cookies”, no rodapé. O fluxo da Gráfica usa a medição otimizada desativada. O código em `dist/analytics.js` registra a página sem a consulta ou âncora da URL e envia o evento `clique_whatsapp_orcamento` sem parâmetros do pedido.

Para conferir a instalação, abra o site, aceite a medição e verifique as visualizações no relatório em tempo real do GA4. Ao recusar, a tag permanece bloqueada. A medição inclui o catálogo público. A Gestão Kriar usa um projeto separado.

A Vercel usa a configuração de `vercel.json`: instala as dependências com `npm ci`, executa `npm run build` e publica `dist/`. O build inclui o PDF.js em `dist/analisador/vendor/pdfjs/` para que a biblioteca e o worker sejam servidos pelo domínio da gráfica.

Os campos do orçamento usam a mesma altura, tipografia, borda e indicação de foco nos campos fixos e nos campos específicos de cada serviço.
