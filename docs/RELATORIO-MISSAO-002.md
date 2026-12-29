# Relatório técnico: Missão 002

Aprimoramento da versão demonstrativa. Versão 0.2.0, 29/12/2026.

**Resumo:** a demonstração está completa e estável nos testes feitos em computador. A revisão encontrou e corrigiu uma falha grave, que fazia os registros sumirem. Os Relatórios agora funcionam. Falta publicar em um endereço para o cliente e testar em celulares reais.

## 1. Alterações realizadas
- Correção da perda de registros causada por data inválida (item 9).
- Relatórios financeiros, em uma versão simples.
- Avisos sobre os dados locais e lembrete semanal de cópia.
- Restauração mais segura, que mostra o conteúdo antes de substituir.
- Botão "Marcar como concluído" no serviço. Sem ele, o cliente cadastraria um trabalho e veria o Início zerado sem entender o motivo.
- Confirmação na tela ao salvar.
- Remoção só dos exemplos, sem apagar o que o cliente cadastrou.

O armazenamento local, a paleta e os componentes do protótipo foram mantidos. Nenhuma dependência foi adicionada.

## 2. Arquivos
**Criados:** `componentes/AvisoDados.tsx`, `dados/lembrete.ts`, `dados/lembrete.test.ts`, `modulos/configuracoes/RestaurarCopia.tsx`, `docs/RELATORIO-MISSAO-002.md`.

**Movido:** `SeletorPeriodo.tsx`, de `modulos/inicio` para `componentes`, pois agora é usado em duas telas.

**Modificados:** `dados/armazenamento.ts`, `dados/exemplo.ts`, `dominio/periodo.ts`, `layout/Layout.tsx`, `layout/formularios.ts`, `Inicio.tsx`, `DetalheServico.tsx`, `FormServico.tsx`, `FormDespesa.tsx`, `Relatorios.tsx`, `Configuracoes.tsx`, dois arquivos de teste, `README.md`, `CHANGELOG.md` e a versão em `package.json`.

## 3. Funcionalidades revisadas
| Área | Resultado |
| --- | --- |
| Dashboard | Correto. Recebeu o aviso sobre os dados |
| Cadastro e edição de serviços | Falha na data corrigida |
| Cadastro e edição de despesas | Mesma falha na data corrigida |
| Cálculo de lucro e margem | Correto, inclusive com prejuízo |
| Navegação | Correta, no computador e no menu do celular |
| Telas menores | Corretas em 1024, 390 e 320 pixels |
| Ligação entre serviços e despesas | Reforçada: não é mais possível criar despesa para serviço já excluído em outra aba |

## 4. Funcionalidades implementadas
**Relatórios:** por mês, por ano ou em todo o período. Mostram faturamento, despesas, lucro estimado, margem, quantidade de serviços concluídos e o resultado de cada um. Serviços em andamento e cancelados ficam fora da conta, e a tela informa quantos são.

**Orientação ao cliente:** um aviso curto no Início, exibido só depois do primeiro cadastro próprio, e uma seção em Configurações com os cinco pontos pedidos e uma orientação para iPhone.

**Cópia de segurança:** baixar arquivo ou copiar como texto. Os dois formatos podem ser restaurados pelo sistema.

## 5. Testes executados
- 37 testes automáticos das regras, dos períodos e do salvamento.
- 45 checagens no Chrome, sobre o build de produção: cadastro, edição, exclusão, lucro, margem, prejuízo, filtros, cópia, restauração, duas abas abertas, reabertura do navegador e larguras de tela.
- **Atualização sobre dados reais da versão 0.1.0:** registros foram criados na versão antiga e abertos na nova.
- Conferência visual das telas por capturas.

## 6. Resultados
- Automáticos: **37 de 37 aprovados.**
- No Chrome: **45 de 45 aprovadas**, em três execuções seguidas. Em execuções anteriores, três checagens falharam porque o roteiro conferia a tela antes de ela atualizar. Medimos a atualização dos filtros em até 12 milissegundos e corrigimos o roteiro, não o sistema.
- Os dados da versão 0.1.0 permaneceram idênticos após a atualização.
- **Não houve teste em iPhone, em Android físico, no Safari nem no Firefox.** O celular foi simulado no Chrome.

## 7. Build
`npm run build` concluído sem erros de tipos ou de lint. Nenhuma vulnerabilidade conhecida nas dependências de uso.

## 8. Situação da versão Web
**Não publicada para o cliente.** O build está pronto e validado. A prévia privada, visível só ao responsável, foi atualizada para a 0.2.0. A publicação depende de uma conta de hospedagem; há opções gratuitas.

**Atenção:** os dados ficam presos ao endereço do site. O endereço deve ser definido antes de o cliente começar a cadastrar. Se mudar depois, ele precisará baixar uma cópia no antigo e restaurar no novo.

## 9. Problemas encontrados
1. **Perda de registros (grave, corrigida).** O campo de data do navegador aceita anos com 5 algarismos, como 20260. A versão 0.1.0 salvava essa data e, ao reabrir, considerava tudo ilegível e mostrava o sistema vazio. Agora a data é recusada, nada ilegível é gravado, e um registro com defeito não esconde os outros. O conteúdo original também é guardado à parte.
2. **Texto copiado não podia ser restaurado (corrigido).** Só o arquivo era aceito.
3. **"Apagar tudo" era a única forma de tirar os exemplos (corrigido).** Isso apagaria também os registros do cliente.

## 10. Pendências
1. Publicar em um endereço definitivo.
2. Testar em um Android e em um iPhone reais, antes de entregar ao cliente.
3. O repositório continua **público**; a Missão 001 pede privado. A mudança é feita no GitHub.
4. Trocar o logotipo, redesenhado a partir da imagem, pelo original do Figma.
5. O sistema registra quando a cópia foi pedida, mas não tem como confirmar que o arquivo foi guardado.

## 11. Commit e branch
Branch `main`, repositório `JalissonBarbosa/MeuServico`.
- `38a8b0b`: correção e proteção dos dados
- `9a2e5d9`: relatórios, avisos e restauração
- `b70c098`: documentação

Este relatório entrou em um commit seguinte.

## 12. Próximas melhorias recomendadas
1. Publicar e acompanhar o primeiro uso do cliente. As perguntas úteis: ele registra as despesas no mesmo dia? Usa mais o celular ou o computador? Sente falta de quê?
2. Confirmar duas regras com ele: toda despesa pertence a um serviço, e o mês do serviço vem de uma única data.
3. Só depois do uso real, decidir sobre categorias editáveis, despesas gerais ou sincronização entre aparelhos.
