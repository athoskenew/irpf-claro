(function () {
  'use strict';

  var DEP_MENSAL = 189.59;
  var DESC_SIMP_MENSAL = 607.20;
  var TETO_SIMP_ANUAL = 16754.34;

  function $(id) { return document.getElementById(id); }

  function num(el, fallback) {
    if (!el) return fallback || 0;
    var s = String(el.value == null ? '' : el.value).trim();
    if (!s) return fallback || 0;
    s = s.replace(/[R$\s%]/g, '');
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : (fallback || 0);
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function calcTabelaMensal(base) {
    if (base <= 2428.80) return { ir: 0, aliq: 0, ded: 0 };
    if (base <= 2826.65) return { ir: Math.max(0, base * 0.075 - 182.16), aliq: 7.5, ded: 182.16 };
    if (base <= 3751.05) return { ir: Math.max(0, base * 0.15 - 394.16), aliq: 15.0, ded: 394.16 };
    if (base <= 4664.68) return { ir: Math.max(0, base * 0.225 - 675.49), aliq: 22.5, ded: 675.49 };
    return { ir: Math.max(0, base * 0.275 - 908.73), aliq: 27.5, ded: 908.73 };
  }

  function calcTabelaAnual(base) {
    if (base <= 29145.60) return { ir: 0, aliq: 0 };
    if (base <= 33919.80) return { ir: Math.max(0, base * 0.075 - 2185.92), aliq: 7.5 };
    if (base <= 45012.60) return { ir: Math.max(0, base * 0.15 - 4729.92), aliq: 15.0 };
    if (base <= 55976.16) return { ir: Math.max(0, base * 0.225 - 8105.88), aliq: 22.5 };
    return { ir: Math.max(0, base * 0.275 - 10904.76), aliq: 27.5 };
  }

  var mode = 'mensal';
  var lastText = '';

  function setMode(next) {
    mode = next === 'anual' ? 'anual' : 'mensal';
    var pM = $('panel-mensal');
    var pA = $('panel-anual');
    if (pM) pM.hidden = mode !== 'mensal';
    if (pA) pA.hidden = mode !== 'anual';
    calc();
  }

  function calcMensal() {
    var renda = Math.max(0, num($('m-renda'), 6500));
    var inss = Math.max(0, num($('m-inss'), 720));
    var deps = Math.max(0, Math.floor(num($('m-deps'), 1)));
    var pensao = Math.max(0, num($('m-pensao'), 0));

    var totalDedLegais = inss + (deps * DEP_MENSAL) + pensao;
    var baseLegal = Math.max(0, renda - totalDedLegais);
    var baseSimp = Math.max(0, renda - DESC_SIMP_MENSAL);

    var rLegal = calcTabelaMensal(baseLegal);
    var rSimp = calcTabelaMensal(baseSimp);

    var melhor = rLegal.ir <= rSimp.ir ? 'legal' : 'simplificado';
    var irMelhor = melhor === 'legal' ? rLegal.ir : rSimp.ir;
    var aliqNominal = melhor === 'legal' ? rLegal.aliq : rSimp.aliq;
    var baseUsada = melhor === 'legal' ? baseLegal : baseSimp;
    var aliqEfetiva = renda > 0 ? (irMelhor / renda) * 100 : 0;
    var economia = Math.abs(rLegal.ir - rSimp.ir);

    $('res-kicker').textContent = irMelhor <= 0.005 ? 'Isento de IRRF na fonte' : 'IRRF mensal devido (melhor opção)';
    $('res-hero').textContent = brl(irMelhor);
    $('res-sub').textContent = melhor === 'legal'
      ? 'Deduções legais vencem (R$ ' + dec(totalDedLegais, 2) + ' > R$ 607,20), economizando ' + brl(economia) + '/mês frente ao desconto simplificado.'
      : 'Desconto simplificado (R$ 607,20) vence as deduções legais (R$ ' + dec(totalDedLegais, 2) + '), economizando ' + brl(economia) + '/mês.';

    $('m1-k').textContent = 'Alíquota efetiva real';
    $('m1-v').textContent = dec(aliqEfetiva, 2) + '%';
    $('m1-s').textContent = 'Faixa nominal: ' + dec(aliqNominal, 1) + '%';

    $('m2-k').textContent = 'Base de cálculo aplicada';
    $('m2-v').textContent = brl(baseUsada);
    $('m2-s').textContent = melhor === 'legal' ? 'Via deduções legais' : 'Via desconto simplificado';

    $('m3-k').textContent = 'IRRF pela outra opção';
    $('m3-v').textContent = brl(melhor === 'legal' ? rSimp.ir : rLegal.ir);
    $('m3-s').textContent = melhor === 'legal' ? 'Se fosse simplificado' : 'Se fosse deduções legais';

    $('m4-k').textContent = 'Estimativa anual (12 meses)';
    $('m4-v').textContent = brl(irMelhor * 12);
    $('m4-s').textContent = 'Sem considerar 13º (tributação exclusiva)';

    $('res-note').textContent = 'Tabela progressiva mensal vigente (faixa isenta até R$ 2.428,80; dependente R$ 189,59; desconto simplificado alternativo de R$ 607,20). A fonte pagadora aplica automaticamente o modelo mais vantajoso ao contribuinte.';

    var svg = $('fig');
    if (svg && window.IrpfVisual) {
      window.IrpfVisual.drawMensal(svg, {
        renda: renda, irLegal: rLegal.ir, irSimp: rSimp.ir,
        melhor: melhor, irMelhor: irMelhor, aliqEfetiva: aliqEfetiva
      });
    }

    lastText = [
      'IRPF Claro — Simulação Mensal',
      'Rendimento tributável: ' + brl(renda) + ' | Deduções legais: ' + brl(totalDedLegais),
      'IRRF Deduções Legais: ' + brl(rLegal.ir) + ' | IRRF Simplificado: ' + brl(rSimp.ir),
      'Melhor opção: ' + (melhor === 'legal' ? 'Deduções legais' : 'Desconto simplificado') + ' -> ' + brl(irMelhor) + '/mês',
      'Alíquota nominal: ' + dec(aliqNominal, 1) + '% | Alíquota efetiva real: ' + dec(aliqEfetiva, 2) + '%'
    ].join('\n');
  }

  function calcAnual() {
    var rendaAno = Math.max(0, num($('a-renda'), 78000));
    var dedAno = Math.max(0, num($('a-ded'), 14500));
    var retido = Math.max(0, num($('a-retido'), 6200));

    var descSimp = Math.min(rendaAno * 0.20, TETO_SIMP_ANUAL);
    var baseComp = Math.max(0, rendaAno - dedAno);
    var baseSimp = Math.max(0, rendaAno - descSimp);

    var rComp = calcTabelaAnual(baseComp);
    var rSimp = calcTabelaAnual(baseSimp);

    var melhor = rComp.ir <= rSimp.ir ? 'completa' : 'simplificada';
    var irDevido = melhor === 'completa' ? rComp.ir : rSimp.ir;
    var saldo = retido - irDevido;
    var aliqEfetiva = rendaAno > 0 ? (irDevido / rendaAno) * 100 : 0;

    if (saldo >= 0) {
      $('res-kicker').textContent = 'Restituição estimada (' + (melhor === 'completa' ? 'Completa' : 'Simplificada') + ')';
      $('res-hero').textContent = brl(saldo);
      $('res-sub').textContent = 'Você reteve ' + brl(retido) + ' na fonte e o imposto devido anual foi de ' + brl(irDevido) + '.';
    } else {
      $('res-kicker').textContent = 'Imposto a pagar (' + (melhor === 'completa' ? 'Completa' : 'Simplificada') + ')';
      $('res-hero').textContent = brl(Math.abs(saldo));
      $('res-sub').textContent = 'O imposto devido (' + brl(irDevido) + ') superou o valor retido na fonte (' + brl(retido) + ').';
    }

    $('m1-k').textContent = 'IR pela Completa';
    $('m1-v').textContent = brl(rComp.ir);
    $('m1-s').textContent = 'Deduções: ' + brl(dedAno);

    $('m2-k').textContent = 'IR pela Simplificada';
    $('m2-v').textContent = brl(rSimp.ir);
    $('m2-s').textContent = 'Desconto 20%: ' + brl(descSimp);

    $('m3-k').textContent = 'Alíquota efetiva anual';
    $('m3-v').textContent = dec(aliqEfetiva, 2) + '%';
    $('m3-s').textContent = 'Sobre renda tributável anual';

    $('m4-k').textContent = 'Economia na escolha';
    $('m4-v').textContent = brl(Math.abs(rComp.ir - rSimp.ir));
    $('m4-s').textContent = melhor === 'completa' ? 'Completa compensa mais' : 'Simplificada compensa mais';

    $('res-note').textContent = 'A Declaração Simplificada aplica 20% de desconto padrão sobre os rendimentos tributáveis, limitado ao teto de R$ 16.754,34. Use a Completa apenas quando suas deduções comprovadas superarem esse valor.';

    var svg = $('fig');
    if (svg && window.IrpfVisual) {
      window.IrpfVisual.drawAnual(svg, {
        irComp: rComp.ir, irSimp: rSimp.ir, melhor: melhor
      });
    }

    lastText = [
      'IRPF Claro — Simulação Anual',
      'Renda tributável anual: ' + brl(rendaAno) + ' | Deduções: ' + brl(dedAno) + ' | Retido: ' + brl(retido),
      'Completa: ' + brl(rComp.ir) + ' | Simplificada: ' + brl(rSimp.ir),
      'Melhor opção: ' + (melhor === 'completa' ? 'Completa' : 'Simplificada') + ' (alíquota efetiva ' + dec(aliqEfetiva, 2) + '%)',
      (saldo >= 0 ? 'Restituição estimada: ' : 'Saldo a pagar: ') + brl(Math.abs(saldo))
    ].join('\n');
  }

  function calc() {
    if (mode === 'anual') calcAnual();
    else calcMensal();
  }

  function init() {
    var seg = $('modo-seg');
    if (seg) {
      seg.addEventListener('change', function () { setMode(seg.value); });
      seg.addEventListener('input', function () { setMode(seg.value); });
    }
    ['m-renda', 'm-inss', 'm-deps', 'm-pensao', 'a-renda', 'a-ded', 'a-retido'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', calc);
      el.addEventListener('change', calc);
    });

    var btnCopy = $('btn-copiar');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (!lastText) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastText).then(function () {
            var old = btnCopy.textContent;
            btnCopy.textContent = 'Resumo copiado';
            setTimeout(function () { btnCopy.textContent = old; }, 1800);
          });
        }
      });
    }

    var btnReset = $('btn-limpar');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        if (mode === 'mensal') {
          $('m-renda').value = '6500';
          $('m-inss').value = '720';
          $('m-deps').value = '1';
          $('m-pensao').value = '0';
        } else {
          $('a-renda').value = '78000';
          $('a-ded').value = '14500';
          $('a-retido').value = '6200';
        }
        calc();
      });
    }

    if (location.hash === '#anual' && seg) {
      seg.value = 'anual';
      setMode('anual');
    } else {
      calc();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
