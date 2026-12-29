# Meu Serviço

Sistema Web de gestão financeira e acompanhamento de serviços para um profissional autônomo de serralheria.

## O que já funciona

- **Início:** faturamento, despesas, lucro, margem, gráfico semanal e serviços recentes, por mês.
- **Serviços:** cadastro, edição, exclusão, pesquisa, filtro por status e detalhes.
- **Despesas:** registro por categoria, sempre ligadas a um serviço.
- **Relatórios:** faturamento, despesas, lucro, margem, quantidade e resultado de cada serviço, por mês, ano ou todo o período.
- **Configurações:** cópia de segurança, restauração, orientações sobre os dados e limpeza.

## Onde os dados ficam

Só no navegador em que foram digitados (`localStorage`). Isso significa que:

- não aparecem em outro celular ou computador;
- somem se os dados do navegador forem limpos;
- no iPhone, o Safari pode apagá-los após 7 dias de uso do navegador sem abrir o site (adicionar o site à Tela de Início evita isso, mas os dados de lá são separados dos do Safari: escolha um e use sempre o mesmo);
- não há login: quem usar o mesmo navegador vê os dados, mas o link sozinho não mostra nada a ninguém.

Use **Configurações → Baixar cópia** com frequência. O Início lembra quando a última cópia tem 7 dias ou mais.

Os dados também dependem do endereço do site: ao trocar de endereço, é preciso baixar uma cópia no antigo e restaurar no novo.

Ao mudar o formato dos dados, mantenha a chave `meu-servico:dados` e converta os registros antigos. Atualizar o sistema nunca deve apagar o que o cliente cadastrou.

## Executar

Requer Node.js 22.13 ou mais novo.

```bash
npm ci
npm run dev        # desenvolvimento
npm run verificar  # lint, testes e build de produção
npm run preview    # abre o build de produção
```

## Organização

```
src/
  dominio/      Regras de negócio, sem interface: lucro, margem, períodos
  dados/        Salvamento. Só armazenamento.ts sabe onde os dados ficam
  componentes/  Peças visuais do protótipo: botão, campo, cartão, tabela
  layout/       Menu, estrutura da página e abertura dos formulários
  modulos/      Telas: inicio, servicos, despesas, relatorios, configuracoes
  index.css     Cores, tipografia e medidas da identidade visual
```

## Regras

- Lucro estimado = valor cobrado − despesas. Margem = lucro ÷ valor cobrado × 100. Só `src/dominio/financeiro.ts` faz essas contas.
- Dinheiro é guardado em centavos inteiros.
- Só serviços **concluídos** entram nos indicadores, com as despesas ligadas a eles. O mês é definido pela data do serviço.
- Lucro estimado não é lucro líquido contábil.

## Publicação

O build gera um site estático em `dist/`, que funciona em qualquer hospedagem. Comando: `npm run build`. Pasta: `dist`.
Não há variáveis de ambiente nem chaves.

Histórico em [CHANGELOG.md](CHANGELOG.md). Relatórios em [docs/](docs).
