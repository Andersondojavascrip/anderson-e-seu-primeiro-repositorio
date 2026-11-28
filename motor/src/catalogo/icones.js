// Placeholders SVG (traço simples, cor herdada) por `produto.icone`.
// Copiados da demo do kit; 'outro' é uma caixa genérica.

const ABRE =
  '<svg viewBox="0 0 120 70" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';

/** @type {Record<string, string>} */
export const ICONES = {
  mesa: ABRE + '<path d="M8 18h104v7H8z"/><path d="M16 25v38M104 25v38M30 25v30M90 25v30"/></svg>',
  cadeira:
    ABRE + '<path d="M46 4v60M74 4v60M46 10h28M46 20h28M46 30h28"/><path d="M40 40h40v6H40z"/><path d="M42 46v18M78 46v18"/></svg>',
  aparador:
    ABRE +
    '<path d="M12 8h96v48H12z"/><path d="M44 8v48M76 8v48M76 24h32M76 40h32"/><path d="M38 30v4M50 30v4M88 16h8M88 32h8M88 48h8"/><path d="M18 56v8M102 56v8"/></svg>',
  cama: ABRE + '<path d="M8 10v54M8 22h12"/><path d="M8 40h104v10H8z"/><path d="M20 34h36v6H20z"/><path d="M112 40v24M8 50v14"/></svg>',
  'criado-mudo': ABRE + '<path d="M34 6h52v50H34z"/><path d="M34 24h52M54 15h12"/><path d="M38 56v8M82 56v8"/></svg>',
  banco: ABRE + '<path d="M8 30h104v7H8z"/><path d="M18 37v26M102 37v26M18 52h84"/></svg>',
  outro: ABRE + '<path d="M30 14h60v46H30z"/><path d="M30 14l12-8h60l-12 8M102 6v46l-12 8"/></svg>',
};

/** SVG do ícone (cai em 'outro' se o valor for desconhecido). */
export function icone(nome) {
  return ICONES[nome] ?? ICONES.outro;
}
