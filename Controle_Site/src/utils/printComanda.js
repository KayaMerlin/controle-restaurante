// Util de impressão de comanda para o PAINEL (gestão)
// Baseado na versão do app do garçom, ajustado para uso aqui.

const NOME_RESTAURANTE = 'RESTAURANTE';
const CHARS_LINHA = 24; // ~24 caracteres por linha para 58mm

function linhaTraco(tamanho = CHARS_LINHA) {
  return '─'.repeat(tamanho);
}

function centralizar(texto, largura = CHARS_LINHA) {
  const t = String(texto).trim();
  if (t.length >= largura) return t.substring(0, largura);
  const espacos = largura - t.length;
  const esq = Math.floor(espacos / 2);
  const dir = espacos - esq;
  return ' '.repeat(esq) + t + ' '.repeat(dir);
}

function alinharDireita(texto, largura = CHARS_LINHA) {
  const t = String(texto).trim();
  if (t.length >= largura) return t.substring(0, largura);
  return ' '.repeat(largura - t.length) + t;
}

function formatarComanda(comanda, mesaLabel) {
  const dataHora = new Date().toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let linhas = [];
  linhas.push('');
  linhas.push(centralizar(NOME_RESTAURANTE));
  linhas.push(centralizar('COMANDA'));
  linhas.push('');
  linhas.push(linhaTraco());
  linhas.push(`Mesa: ${mesaLabel}  |  Comanda #${comanda.id || '-'}`);
  linhas.push(`Data: ${dataHora}`);
  linhas.push(linhaTraco());
  linhas.push('');
  linhas.push('  ITENS PEDIDOS');
  linhas.push(linhaTraco());

  const itens = comanda.itens || [];
  let totalGeral = 0;

  itens.forEach((item) => {
    const nome = (item.produto_nome || item.nome_produto || item.nome || 'Item').substring(0, 18);
    const qtd = item.quantidade || 1;
    const precoUnit = parseFloat(item.preco_unitario_momento || item.preco || 0);
    const subtotal = qtd * precoUnit;
    totalGeral += subtotal;

    linhas.push(`${qtd}x ${nome}`);
    linhas.push(`    R$ ${precoUnit.toFixed(2)} un.  = R$ ${subtotal.toFixed(2)}`);
    if (item.observacao) {
      linhas.push(`    Obs: ${String(item.observacao).substring(0, 22)}`);
    }
    linhas.push('');
  });

  if (itens.length === 0) {
    linhas.push('  (Nenhum item)');
    linhas.push('');
  }

  // Garantir que o total seja sempre número, mesmo que venha como string "0,06" ou "R$ 0.06"
  let brutoTotal = comanda.valor_total != null ? comanda.valor_total : totalGeral;
  if (typeof brutoTotal !== 'number') {
    // Remove tudo que não for dígito, vírgula ou ponto e converte vírgula em ponto
    const limpo = String(brutoTotal)
      .replace(/[^\d.,-]/g, '')
      .replace(',', '.');
    brutoTotal = parseFloat(limpo);
  }
  if (!Number.isFinite(brutoTotal)) {
    brutoTotal = 0;
  }
  const totalFinal = brutoTotal;

  linhas.push(linhaTraco());
  linhas.push(
    alinharDireita(
      `TOTAL: R$ ${totalFinal.toFixed(2)}`
    )
  );
  linhas.push(linhaTraco());
  linhas.push('');
  linhas.push(centralizar('Obrigado! Volte sempre.'));
  linhas.push('');
  linhas.push(centralizar(`Impresso em ${dataHora}`));
  linhas.push('');
  linhas.push('');

  return linhas.join('\n');
}

export function imprimirComanda(comanda) {
  if (!comanda) return;

  const mesaLabel = comanda.numero_mesa || comanda.mesa_numero || comanda.mesa_id || '-';
  const texto = formatarComanda(comanda, mesaLabel);

  const janela = window.open('', '_blank', 'width=280,height=400,scrollbars=no');
  if (!janela) {
    alert('Permita pop-ups para imprimir a comanda.');
    return;
  }

  janela.document.write(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Comanda Mesa ${mesaLabel}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', Courier, monospace;
      font-size: 11px;
      line-height: 1.35;
      padding: 8px;
      width: 58mm;
      min-width: 58mm;
      max-width: 58mm;
      background: white;
      color: #000;
      white-space: pre-wrap;
      word-break: break-word;
    }
    @media print {
      body { width: 58mm !important; min-width: 58mm !important; }
      .no-print { display: none !important; }
    }
    .acoes { margin-top: 12px; }
    .acoes button {
      font-size: 12px;
      padding: 8px 12px;
      margin-right: 8px;
      cursor: pointer;
      background: #5e72e4;
      color: white;
      border: none;
      border-radius: 6px;
    }
    .acoes button:hover { background: #3f51b5; }
  </style>
</head>
<body>
  <pre id="conteudo">${texto.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
  <div class="acoes no-print">
    <button onclick="window.print()">🖨️ Imprimir (POS-58)</button>
    <button onclick="window.close()">Fechar</button>
  </div>
  <script>
    window.onload = function() {
      window.print();
    };
  </script>
</body>
</html>
  `);

  janela.document.close();
  janela.focus();
}

export default imprimirComanda;

