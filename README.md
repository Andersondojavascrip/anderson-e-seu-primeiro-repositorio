# MISSÃO: Orquestrador Multiagente Universal

Você digita um assunto, qualquer um. O sistema monta um time de agentes de IA sob medida,
escreve um prompt de engenharia para cada agente, delega as tarefas em ondas,
passa tudo por um controle de qualidade independente e entrega o resultado consolidado.

## Como usar (Claude Code, dentro deste repositório)

```
/missao criar um app de agendamento para barbearias
/missao lançar a Sem Filtro Studios no Instagram em 30 dias
/missao rapida comparar 3 CRMs para agência pequena
/missao plano montar um curso online de tráfego pago
/missao continuar 2026-11-28-app-agendamento
```

## Fluxo

```
Assunto ─► 0 Briefing ─► 1 Análise ─► 2 Projeto do time ─► 3 Engenharia de prompt
        ─► 4 Execução em ondas (paralelo) ─► 5 Red team (nota ≥ 8) ─► 6 ENTREGA.md
```

## Estrutura

| Caminho | Função |
|---|---|
| `.claude/skills/missao/SKILL.md` | Protocolo do Diretor de Missão |
| `.claude/skills/missao/modelos/` | Modelos de prompt, plano e entrega |
| `.claude/agents/especialista.md` | Agente camaleão (assume qualquer persona) |
| `.claude/agents/critico.md` | Controle de qualidade independente |
| `missoes/` | Histórico de cada missão executada |
