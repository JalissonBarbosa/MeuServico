# Relatório técnico: Missão 001

## 1. Identificação
Missão 001, Fundação do Meu Serviço, versão Web. Versão 0.1.0, 29/12/2026.

**Resumo:** os critérios de conclusão da missão foram atendidos. O sistema abre, navega, calcula e salva. Não está publicado em endereço para o cliente, e os dados ficam só no navegador, por decisão tomada durante a missão.

## 2. Objetivo
Preparar a estrutura e entregar a primeira versão visual funcional, com a identidade aprovada no Figma, navegação, Dashboard e adaptação para celular.

## 3. Tecnologias
React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router, Lucide (ícones), fonte Inter e Vitest (testes).

## 4. Arquitetura
Três camadas: telas → regras de negócio → salvamento. As regras não dependem da interface. Só o arquivo `src/dados/armazenamento.ts` sabe onde os dados ficam. Um banco futuro entra por ele; como o salvamento passaria a depender da internet, os formulários precisarão de ajustes para mostrar carregamento.

## 5. Estrutura de pastas
```
src/dominio/      regras: lucro, margem, períodos, categorias
src/dados/        salvamento no navegador e dados de exemplo
src/componentes/  peças visuais do protótipo
src/layout/       menu e estrutura da página
src/modulos/      inicio, servicos, despesas, relatorios, configuracoes
docs/             relatórios
```

## 6. Arquivos criados
Todos, pois o repositório estava vazio. Principais:
- Regras: `financeiro.ts`, `periodo.ts`, `tipos.ts`
- Dados: `armazenamento.ts`, `exemplo.ts`, `useDados.ts`
- Telas: `Inicio.tsx`, `GraficoSemanas.tsx`, `ListaServicos.tsx`, `DetalheServico.tsx`, `FormServico.tsx`, `FormDespesa.tsx`, `Relatorios.tsx`, `Configuracoes.tsx`
- Base: `Layout.tsx`, 7 componentes visuais, `README.md`, `CHANGELOG.md`

## 7. Arquivos modificados
Nenhum preexistente.

## 8. Dependências
- Uso: `react`, `react-dom`, `react-router`, `lucide-react`, `@fontsource-variable/inter`.
- Desenvolvimento: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `oxlint` e pacotes de tipos.
- **Biblioteca de componentes pronta:** não foi usada. O Figma já traz a biblioteca própria, com poucas peças, e reproduzi-la deu mais fidelidade com menos dependências.
- **Supabase:** não foi usado, por decisão do responsável.

## 9. Funcionalidades
| Área | Situação |
| --- | --- |
| Dashboard: indicadores, gráfico semanal, margem, recentes, filtro por mês | Pronto |
| Serviços: cadastro, edição, exclusão, pesquisa, status e detalhes | Pronto |
| Despesas: cadastro, edição e exclusão, por categoria e ligadas a um serviço | Pronto |
| Configurações: cópia, restauração, limpeza, lista de categorias | Pronto |
| Dados de exemplo iguais aos do protótipo | Pronto |
| Relatórios | Só a navegação |
| Editar categorias de despesas | Não implementado |

Serviços e despesas foram além do mínimo da missão, para o cliente conseguir experimentar o sistema.

## 10. Testes e resultados
- **Automáticos: 25 de 25 aprovados.** Cobrem o exemplo da missão (R$ 1.000, despesas de R$ 500, margem de 50%), prejuízo, leitura de valores digitados, períodos, salvamento, duas abas abertas e arquivo inválido.
- **No Chrome, com o build de produção: 23 de 23 checagens aprovadas.** Percorrem navegação, cadastros, validação, exclusão, cópia e restauração, e confirmam que os dados continuam após fechar o navegador.
- **Larguras conferidas:** 1440, 1024, 390 e 320 pixels.
- **Não testado:** Safari/iPhone, celular Android físico e Firefox. O celular foi simulado no Chrome.

## 11. Build de produção
Executado com sucesso (`npm run build`), sem erros de tipos ou de lint. `npm audit` sem vulnerabilidades nas dependências de uso.

## 12. Banco de dados
Não há. Os dados ficam no `localStorage` do navegador. Consequências:
- **Não sincroniza:** celular e computador têm dados separados. Isso difere do item 8 da missão original.
- **Pode perder dados:** limpar o navegador apaga tudo. No iPhone, o Safari pode apagar após 7 dias de uso sem abrir o site; adicionar à Tela de Início evita isso.
- **Sem login:** o link não expõe dados, pois eles não saem do aparelho. Quem usar o mesmo navegador, porém, consegue vê-los.
- **Proteção atual:** cópia de segurança manual em Configurações.

## 13. Publicação Web
**Não publicada para o cliente.** Existe uma prévia privada, visível só ao responsável, para avaliação. O site é estático e está pronto para qualquer hospedagem (comando `npm run build`, pasta `dist`). Depende de uma conta de hospedagem.

## 14. Commit e branch
Branch `main`, repositório `JalissonBarbosa/MeuServico`. Código da entrega: commit `69ab9f5`. Este relatório entrou em um commit seguinte.

## 15. Problemas encontrados
- **Acesso ao Figma negado:** a conta conectada não tem permissão no arquivo. A interface foi feita a partir da imagem enviada, que traz cores, fonte, medidas e componentes. O logotipo foi redesenhado a partir dela e deve ser trocado pelo original.
- **Tela em branco ao navegar no Chrome atual:** encontrada nos testes e corrigida.
- **No celular, menu que reabria sozinho e mês cortado:** corrigidos.
- **Tabela maior que o cartão em telas de 1024 pixels:** corrigida.

## 16. Pendências
1. **Repositório público.** A missão pede privado. Não há senhas nem dados reais nele, mas a mudança precisa ser feita no GitHub.
2. Escolher a hospedagem e publicar.
3. Testar em um celular Android e em um iPhone reais.
4. Receber o logotipo original do Figma.
5. Validar com o cliente: toda despesa pertence a um serviço (sem despesas gerais), e o mês do serviço é definido por uma única data.

## 17. Próxima etapa recomendada
Publicar e deixar o cliente usar por alguns dias, com cópias de segurança. Em seguida, implementar os Relatórios. Se ele precisar dos mesmos dados no celular e no computador, o banco de dados passa a ser a prioridade.
