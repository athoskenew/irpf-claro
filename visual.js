(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function drawMensal(svg, d) {
    var W = 520, H = 172;
    var barX = 16, barW = W - 32;
    var maxIR = Math.max(d.irLegal, d.irSimp, 1);
    var wLeg = d.irLegal > 0 ? Math.max(10, Math.round((d.irLegal / maxIR) * barW)) : 0;
    var wSim = d.irSimp > 0 ? Math.max(10, Math.round((d.irSimp / maxIR) * barW)) : 0;

    var cLeg = d.melhor === 'legal' ? 'var(--k, #047857)' : '#94A3B8';
    var cSim = d.melhor === 'simplificado' ? 'var(--k, #047857)' : '#94A3B8';

    var rendaMax = Math.max(d.renda, 1);
    var wIr = d.irMelhor > 0 ? Math.max(6, Math.round((d.irMelhor / rendaMax) * barW)) : 0;
    var wRest = Math.max(0, barW - wIr);

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="24" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Deduções legais (' + esc(brl(d.irLegal)) + ') vs. Desconto simplificado (' + esc(brl(d.irSimp)) + ')</text>',
      '<rect x="' + barX + '" y="34" width="' + barW + '" height="18" rx="5" fill="var(--ct-border, #E2E5EC)"/>',
      wLeg > 0 ? '<rect x="' + barX + '" y="34" width="' + wLeg + '" height="18" rx="5" fill="' + cLeg + '"/>' : '',
      '<rect x="' + barX + '" y="58" width="' + barW + '" height="18" rx="5" fill="var(--ct-border, #E2E5EC)"/>',
      wSim > 0 ? '<rect x="' + barX + '" y="58" width="' + wSim + '" height="18" rx="5" fill="' + cSim + '"/>' : '',
      '<text x="16" y="106" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Peso real do IR na renda (alíquota efetiva ' + d.aliqEfetiva.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%)</text>',
      '<rect x="' + barX + '" y="116" width="' + wRest + '" height="24" rx="6" fill="var(--k, #047857)" opacity="0.25"/>',
      wIr > 0 ? '<rect x="' + (barX + wRest) + '" y="116" width="' + wIr + '" height="24" rx="6" fill="var(--k2, #B45309)"/>' : '',
      '<text x="16" y="158" font-size="11.5" fill="var(--ct-fg-muted, #525866)">Renda após IRRF: ' + esc(brl(Math.max(0, d.renda - d.irMelhor))) + ' · IRRF devido: ' + esc(brl(d.irMelhor)) + '</text>'
    ];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  function drawAnual(svg, d) {
    var W = 520, H = 160;
    var barX = 16, barW = W - 32;
    var maxIR = Math.max(d.irComp, d.irSimp, 1);
    var wComp = d.irComp > 0 ? Math.max(10, Math.round((d.irComp / maxIR) * barW)) : 0;
    var wSimp = d.irSimp > 0 ? Math.max(10, Math.round((d.irSimp / maxIR) * barW)) : 0;
    var cComp = d.melhor === 'completa' ? 'var(--k, #047857)' : '#94A3B8';
    var cSimp = d.melhor === 'simplificada' ? 'var(--k, #047857)' : '#94A3B8';

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="26" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Declaração Completa (' + esc(brl(d.irComp)) + ')</text>',
      '<rect x="' + barX + '" y="36" width="' + barW + '" height="22" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      wComp > 0 ? '<rect x="' + barX + '" y="36" width="' + wComp + '" height="22" rx="6" fill="' + cComp + '"/>' : '',
      '<text x="16" y="84" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Declaração Simplificada (' + esc(brl(d.irSimp)) + ')</text>',
      '<rect x="' + barX + '" y="94" width="' + barW + '" height="22" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      wSimp > 0 ? '<rect x="' + barX + '" y="94" width="' + wSimp + '" height="22" rx="6" fill="' + cSimp + '"/>' : '',
      '<text x="16" y="142" font-size="11.5" fill="var(--ct-fg-muted, #525866)">Economia na melhor opção: ' + esc(brl(Math.abs(d.irComp - d.irSimp))) + ' no ano</text>'
    ];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  window.IrpfVisual = { drawMensal: drawMensal, drawAnual: drawAnual };
})();
