document.querySelectorAll('[data-service]').forEach(button=>button.addEventListener('click',()=>{
  const selector=document.getElementById('service');
  selector.value=button.dataset.service;
  selector.dispatchEvent(new Event('input',{bubbles:true}));
  document.getElementById('orcamento').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}));
const contacts = window.KRIAR_CONTACTS || {};
const whatsappNumber = String(contacts.whatsapp || '').replace(/\D/g, '');
const whatsappReady = /^55\d{10,11}$/.test(whatsappNumber);
const form = document.getElementById('quote-form');
const summary = document.getElementById('summary');
const result = document.getElementById('result');
const whatsappOrder = document.getElementById('whatsapp-order');
const service = form.elements.servico;
const fields = document.getElementById('quote-fields');
const analyzer = document.getElementById('quote-analyzer');
const pdfInput = document.getElementById('quote-pdf-file');
const pdfChoose = document.getElementById('quote-pdf-choose');
const pdfName = document.getElementById('quote-pdf-name');
const quoteItem = document.getElementById('quote-item');
const customerPhone = form.elements.whatsappCliente;
const coverageFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const coveragePercent = value => coverageFormat.format(value) + '%';
const pdfStatus = document.getElementById('quote-pdf-status');
const printOptions = [
  ['paginas', 'Páginas por exemplar', 'number'],
  ['papel', 'Tipo de papel', ['Sulfite A4 75 g', 'Sulfite A3 75 g', 'Outro (informe nos detalhes)', 'Quero orientação']],
  ['impressora', 'Tipo de impressora', ['Jato de tinta (Epson)', 'Laser (Canon)', 'Quero orientação']],
  ['cores', 'Cor da impressão', ['Preto e branco', 'Colorido', 'Misto', 'Quero orientação']],
  ['lados', 'Lados impressos', ['Somente frente', 'Frente e verso', 'Quero orientação']],
];
const finishing = ['acabamento', 'Acabamento'];
const publicationFields = [...printOptions, ['capa', 'Papel da capa (opcional)']];
const customization = [['produto', 'Produto'], ['estampa', 'Medidas da estampa'], ['locais', 'Locais da aplicação']];
const specifications = {
  'Impressão e xerox': [...printOptions, finishing],
  'Livros, livretos e revistas': publicationFields,
  'Brindes personalizados': customization,
  'Sublimação': customization,
  'DTF UV': customization,
  'DTF Têxtil': [...customization, ['tamanhos', 'Tamanhos e quantidades por tamanho']],
  'Impressão 3D': [['cor3d', 'Cor desejada'], ['modelo', 'Arquivo 3D', ['Tenho STL ou 3MF', 'Preciso de modelagem']]],
  'Encadernação': [['imprimir', 'A Kriar também vai imprimir?', ['Sim', 'Não']], finishing],
  'Provas e materiais escolares': [
    ['alunos', 'Número de alunos', 'number'], ['disciplinas', 'Número de disciplinas', 'number'],
    ['aplicacoes', 'Aplicações por disciplina', 'number'], ...printOptions, finishing,
  ],
};
const pdfServices = new Set(['Impressão e xerox', 'Livros, livretos e revistas', 'Provas e materiais escolares']);
let catalogProduct;
let pdfAnalysis;
let pdfRun;

function clearPdfAnalysis() {
  pdfRun?.abort();
  pdfRun = undefined;
  pdfInput.value = '';
  pdfName.textContent = 'Nenhum documento anexado';
  pdfAnalysis = undefined;
  pdfStatus.hidden = true;
}

function updateAnalyzer() {
  const bindingPrint = service.value === 'Encadernação' && form.elements.imprimir?.value === 'Sim';
  fields.querySelectorAll('[data-binding-print]').forEach(label => {
    label.hidden = !bindingPrint;
    label.lastElementChild.disabled = !bindingPrint;
  });
  analyzer.hidden = !pdfServices.has(service.value) && !bindingPrint;
  analyzer.style.display = analyzer.hidden ? 'none' : '';
  if (bindingPrint) fields.after(analyzer);
}

function renderFields() {
  clearPdfAnalysis();
  quoteItem.hidden = !service.value;
  analyzer.style.display = '';
  quoteItem.before(analyzer);
  const binding = service.value === 'Encadernação';
  const serviceFields = specifications[service.value] ?? [];
  fields.replaceChildren(...[...serviceFields, ...(binding ? printOptions : [])].map(([name, title, type], index) => {
    const label = document.createElement('label');
    label.textContent = title;
    if (index >= serviceFields.length) label.dataset.bindingPrint = '';
    const control = document.createElement(Array.isArray(type) ? 'select' : 'input');
    control.name = name;
    if (Array.isArray(type)) {
      control.add(new Option('Selecione', ''));
      type.forEach(option => control.add(new Option(option)));
    } else if (type === 'number') {
      control.type = 'number';
      control.min = '1';
      control.step = '1';
    } else {
      control.maxLength = 160;
    }
    label.append(control);
    return label;
  }));
  updateAnalyzer();
}

service.addEventListener('input', () => {
  catalogProduct = undefined;
  renderFields();
});
renderFields();
form.elements.quantidade.setAttribute('aria-label', 'Quantidade de unidades ou exemplares');
pdfChoose.addEventListener('click', () => pdfInput.click());
pdfInput.addEventListener('change', async () => {
  const file = pdfInput.files[0];
  clearPdfAnalysis();
  if (!file) return;
  result.hidden = true;
  whatsappOrder.removeAttribute('href');
  const run = new AbortController();
  pdfRun = run;
  pdfStatus.hidden = false;
  pdfStatus.textContent = 'Abrindo ' + file.name + '…';
  const showStatus = message => { pdfStatus.textContent = message; };
  let AnalysisError;
  try {
    const { getAnalysisConfig } = await import('./analisador/js/config.js');
    const config = getAnalysisConfig(location);
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
      showStatus('Selecione um arquivo PDF.');
      return;
    }
    if (file.size > config.maxFileBytes) {
      showStatus(`O arquivo excede o limite de ${config.maxFileBytes / 1_000_000} MB.`);
      return;
    }
    if (run.signal.aborted) return;
    pdfName.textContent = file.name;
    const [renderer, { classifyDocument, analyzeDuplexSheets }] = await Promise.all([
      import('./analisador/js/pdf-renderer.js'),
      import('./analisador/js/document-classifier.js'),
    ]);
    AnalysisError = renderer.AnalysisError;
    run.signal.throwIfAborted();
    const pages = [];
    await renderer.analyzePdf(file, config, run.signal, (total, page) => {
      if (page) pages.push(page);
      if (!run.signal.aborted) showStatus(`Analisando PDF: ${pages.length} de ${total} páginas.`);
    });
    if (run.signal.aborted) return;
    const averageArea = pages.reduce((sum, page) => sum + page.area, 0) / pages.length;
    const colorPages = pages.filter(page => page.hasColor);
    pdfAnalysis = {
      filename: file.name.replace(/[\r\n]/g, ' '), pages: pages.length, averageArea,
      colorPages: colorPages.length,
      mixedColorAverage: colorPages.length ? colorPages.reduce((sum, page) => sum + page.area, 0) / colorPages.length : null,
      mixedPageColors: pages.map(page => page.hasColor ? 'C' : 'P').join(''),
      mixedColorCoverage: colorPages.length ? classifyDocument(colorPages).automaticCategory : null,
      duplex: analyzeDuplexSheets(pages),
      ...classifyDocument(pages),
    };
    form.elements.paginas.value = pages.length;
    result.hidden = true;
    whatsappOrder.removeAttribute('href');
    showStatus(`${pages.length} páginas importadas. Cobertura média por face: ${coveragePercent(averageArea)}. Faixa de cobertura: ${coveragePercent(pdfAnalysis.automaticCategory)}. Anexe o PDF original na conversa do WhatsApp.`);
  } catch (error) {
    if (!run.signal.aborted) {
      showStatus(AnalysisError && error instanceof AnalysisError
        ? error.message : 'Não foi possível analisar o PDF. Tente outro arquivo ou informe as páginas manualmente.');
    }
  } finally {
    if (pdfRun === run) pdfRun = undefined;
  }
});

function normalizedPhone(value) {
  const digits = value.replace(/\D/g, '');
  if (/^[1-9]\d[2-9]\d{7,8}$/.test(digits)) return '+55' + digits;
  return /^55[1-9]\d[2-9]\d{7,8}$/.test(digits) ? '+' + digits : '';
}

form.addEventListener('input', event => {
  if (event.target.name === 'imprimir') {
    clearPdfAnalysis();
    updateAnalyzer();
  }
  if (event.target.name === 'paginas') clearPdfAnalysis();
  customerPhone.setCustomValidity('');
  result.hidden = true;
  whatsappOrder.removeAttribute('href');
  form.elements.nome.setCustomValidity('');
});
form.addEventListener('submit', event => {
  event.preventDefault();
  form.elements.nome.setCustomValidity(form.elements.nome.value.trim() ? '' : 'Preencha este campo.');
  const phone = normalizedPhone(customerPhone.value);
  customerPhone.setCustomValidity(phone ? '' : 'Informe um WhatsApp brasileiro com DDD.');
  if (!form.reportValidity()) return;
  if (pdfRun) {
    pdfStatus.textContent = 'Aguarde a análise do PDF para revisar o pedido.';
    return;
  }
  const data = new FormData(form);
  const lines = [
    'PEDIDO DE ORÇAMENTO — GRÁFICA KRIAR', '',
    `Nome: ${data.get('nome').trim()}`,
    `WhatsApp do cliente: ${phone}`,
    `Serviço: ${data.get('servico')}`,
    `Quantidade: ${data.get('quantidade')}`
  ];
  if (catalogProduct && !form.elements.produto) lines.push(`Produto: ${catalogProduct}`);
  const deadline = String(data.get('prazo') || '');
  if (deadline) lines.push(`Prazo desejado: ${deadline.split('-').reverse().join('/')}`);
  for (const [field, label] of [['medidas', 'Medidas'], ['arte', 'Arte'], ['recebimento', 'Recebimento']]) {
    const value = String(data.get(field) || '').trim();
    if (value) lines.push(`${label}: ${value}`);
  }
  for (const control of fields.querySelectorAll('input, select')) {
    const value = String(data.get(control.name) || '').trim();
    if (value) lines.push(control.parentElement.firstChild.textContent + ': ' + value);
  }
  if (pdfAnalysis) {
    lines.push('', 'Análise do PDF:',
      'Arquivo: ' + pdfAnalysis.filename,
      'Cobertura média por face: ' + coveragePercent(pdfAnalysis.averageArea),
      'Categoria de cobertura do analisador: ' + pdfAnalysis.automaticCategory + '%',
      ...(data.get('cores') === 'Misto' ? [
        'Páginas com cor detectada por exemplar: ' + pdfAnalysis.colorPages,
        'Páginas sem cor detectada por exemplar: ' + (pdfAnalysis.pages - pdfAnalysis.colorPages),
        ...(data.get('lados') === 'Frente e verso' ? [
          'Folhas coloridas frente e verso por exemplar: ' + pdfAnalysis.duplex.colorDuplex,
          'Folhas P&B frente e verso por exemplar: ' + pdfAnalysis.duplex.monoDuplex,
          'Página avulsa: ' + pdfAnalysis.duplex.last,
          ...(pdfAnalysis.duplex.colorCategory === null ? [] : [
            'Cobertura média das folhas coloridas: ' + coveragePercent(pdfAnalysis.duplex.colorAverage),
            'Faixa das folhas coloridas: ' + pdfAnalysis.duplex.colorCategory + '%',
          ]),
        ] : ['Sequência de impressão (C=colorida, P=P&B): ' + pdfAnalysis.mixedPageColors]),
        ...(pdfAnalysis.mixedColorCoverage === null ? ['Faixa das páginas coloridas: Não se aplica (sem páginas coloridas)'] : [
          'Cobertura média das páginas coloridas: ' + coveragePercent(pdfAnalysis.mixedColorAverage),
          'Faixa das páginas coloridas: ' + pdfAnalysis.mixedColorCoverage + '%',
        ]),
      ] : []),
      'Vou anexar o PDF original nesta conversa.');
  }
  const details = String(data.get('detalhes') || '').trim();
  if (details) lines.push('', 'Detalhes do projeto:', details);
  summary.value = lines.join('\n');
  result.hidden = false;
  if (!whatsappReady) {
    whatsappOrder.hidden = true;
    document.getElementById('copy-status').textContent = 'Pedido pronto. Copie ou baixe o resumo para compartilhar com a gráfica.';
    return;
  }
  const destination = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(summary.value)}`;
  whatsappOrder.href = destination;
  whatsappOrder.hidden = false;
  document.getElementById('copy-status').textContent = 'Confira o resumo e abra o WhatsApp para enviar.';
  summary.focus();
});
document.getElementById('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(summary.value);document.getElementById('copy-status').textContent='Pedido copiado!'}catch{summary.focus();summary.select();document.getElementById('copy-status').textContent='Selecione o texto e use a opção copiar do seu dispositivo.'}});
document.getElementById('download').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([summary.value],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='pedido-orcamento-kriar.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});



(() => {
  const carousel = document.querySelector('.product-carousel');
  if (!carousel) return;
  const viewport = carousel.querySelector('.carousel-viewport');
  const track = carousel.querySelector('.carousel-track');
  const group = carousel.querySelector('.carousel-group');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, offset = 0, pointer = null, startX = 0, dragOffset = 0;
  let previousTime = null, frame = null;
  const paint = () => {
    if (width <= 0) return;
    offset = ((offset % width) + width) % width;
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  };
  const measure = () => { width = group.getBoundingClientRect().width; paint(); };
  const advance = time => {
    if (previousTime !== null && pointer === null && !document.hidden) {
      offset += Math.min(time - previousTime, 50) * .04;
      paint();
    }
    previousTime = time;
    frame = reducedMotion.matches ? null : requestAnimationFrame(advance);
  };
  const syncMotion = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
    if (!reducedMotion.matches) frame = requestAnimationFrame(advance);
  };
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId;
    startX = event.clientX;
    dragOffset = offset;
    carousel.classList.add('is-dragging');
    viewport.setPointerCapture(pointer);
    if (event.pointerType === 'mouse') event.preventDefault();
  });
  viewport.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    offset = dragOffset - (event.clientX - startX);
    paint();
  });
  const finish = event => {
    if (pointer === null || event.pointerId !== pointer) return;
    const releasedPointer = pointer;
    pointer = null;
    previousTime = null;
    carousel.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(releasedPointer)) viewport.releasePointerCapture(releasedPointer);
  };
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
  viewport.addEventListener('lostpointercapture', finish);
  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    offset += event.key === 'ArrowRight' ? 160 : -160;
    paint();
    previousTime = null;
  });
  document.addEventListener('visibilitychange', () => { previousTime = null; });
  reducedMotion.addEventListener('change', syncMotion);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measure).observe(group);
  else window.addEventListener('resize', measure);
  measure();
  syncMotion();
})();

(() => {
  const products = {"Canecas": {"service": "Brindes personalizados", "detail": "Informe a quantidade e a arte desejada."}, "Panfletos": {"service": "Impressão e xerox", "detail": "Informe formato, quantidade e impressão frente ou frente e verso."}, "Livros": {"service": "Livros, livretos e revistas", "detail": "Informe formato, páginas, quantidade e acabamento."}, "Brindes personalizados": {"service": "Brindes personalizados", "detail": "Conte qual produto deseja e a quantidade."}, "Agendas": {"service": "Brindes personalizados", "detail": "Informe a quantidade e os detalhes da personalização."}, "Impressão 3D": {"service": "Impressão 3D", "detail": "Envie seu modelo em 3MF ou STL para conferência."}, "Camisas": {"service": "Brindes personalizados", "detail": "Informe quantidade, tamanhos e a arte desejada."}, "Revistas": {"service": "Livros, livretos e revistas", "detail": "Informe formato, páginas, quantidade e acabamento."}, "Crachás": {"service": "Brindes personalizados", "detail": "Informe quantidade, medidas e dados da personalização."}, "Livretos": {"service": "Livros, livretos e revistas", "detail": "Informe formato, número de páginas e quantidade."}, "Encadernação": {"service": "Impressão e xerox", "detail": "Informe formato e quantidade de folhas e exemplares."}, "Informativos": {"service": "Impressão e xerox", "detail": "Informe formato, quantidade e número de páginas."}, "Impressão em Papel Comum": {"service": "Impressão e xerox", "detail": "Informe formato, quantidade e impressão colorida ou em preto e branco."}, "Impressão em Papéis Especiais": {"service": "Impressão e xerox", "detail": "Informe o tipo de papel desejado, formato e quantidade."}, "Impressão de Fotos": {"service": "Impressão e xerox", "detail": "Informe o tamanho das fotos e a quantidade."}, "Encadernação Espiral": {"service": "Impressão e xerox", "detail": "Informe formato, quantidade de folhas e número de exemplares."}, "Plastificação": {"service": "Impressão e xerox", "detail": "Informe o tamanho do material e a quantidade."}, "Cartões de Visita": {"service": "Impressão e xerox", "detail": ""}, "Tags Personalizadas": {"service": "Impressão e xerox", "detail": ""}, "Panfletos / Flyers": {"service": "Impressão e xerox", "detail": ""}, "Pastas com Orelha": {"service": "Impressão e xerox", "detail": ""}, "Receituários Personalizados": {"service": "Impressão e xerox", "detail": ""}, "Livretos e Cartilhas": {"service": "Livros, livretos e revistas", "detail": ""}, "Carteiras de Vacinação": {"service": "Impressão e xerox", "detail": ""}, "Cartões de Agradecimento": {"service": "Impressão e xerox", "detail": ""}, "Blocos e Talões": {"service": "Impressão e xerox", "detail": ""}, "Blocos de Rifas": {"service": "Impressão e xerox", "detail": ""}, "Crachás Personalizados": {"service": "Impressão e xerox", "detail": ""}, "Credenciais": {"service": "Impressão e xerox", "detail": ""}, "Bottons / Broches": {"service": "Brindes personalizados", "detail": ""}, "Canecas Personalizadas": {"service": "Brindes personalizados", "detail": ""}, "Marca-páginas": {"service": "Brindes personalizados", "detail": ""}, "Ímãs de Geladeira": {"service": "Brindes personalizados", "detail": ""}, "Cardápios Plastificados": {"service": "Impressão e xerox", "detail": ""}, "Cardápios em PVC": {"service": "Impressão e xerox", "detail": ""}, "Cadernos Capa Dura": {"service": "Brindes personalizados", "detail": ""}, "Agendas Personalizadas": {"service": "Brindes personalizados", "detail": ""}, "Blocos e Cadernetas": {"service": "Brindes personalizados", "detail": ""}, "Etiquetas Escolares": {"service": "Brindes personalizados", "detail": ""}, "Calendários de Parede": {"service": "Impressão e xerox", "detail": ""}, "Calendários de Parede Grandes": {"service": "Impressão e xerox", "detail": ""}, "Calendários de Destaque": {"service": "Impressão e xerox", "detail": ""}, "Calendários de Mesa Triangulares": {"service": "Impressão e xerox", "detail": ""}, "Calendários de Mesa Wire-O": {"service": "Impressão e xerox", "detail": ""}, "Ímãs com Calendário": {"service": "Impressão e xerox", "detail": ""}};
  const name = new URLSearchParams(window.location.search).get("produto");
  if (!Object.prototype.hasOwnProperty.call(products, name)) return;
  const catalogService = /^Encadernação/.test(name) ? 'Encadernação' : products[name].service;
  service.value = catalogService;
  renderFields();
  if (form.elements.produto) form.elements.produto.value = name;
  catalogProduct = name;
})();
