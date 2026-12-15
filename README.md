# Controle Financeiro

Sistema pessoal de controle de gastos, receitas, investimentos e extratos bancários.
Funciona no navegador e pode ser instalado no celular como aplicativo.

- **Site:** https://visorfinances.vercel.app
- **Banco de dados:** Supabase (plano gratuito), projeto `llqtayvssjsocqagncle`
- **Hospedagem:** Vercel, publicada automaticamente a cada envio para o GitHub

## Estrutura

| Arquivo | Para que serve |
|---|---|
| `index.html` | O sistema inteiro |
| `manifest.webmanifest`, `sw.js`, `icons/` | Instalação no celular e ícones |
| `vercel.json` | Regras de segurança da hospedagem |
| `supabase/schema.sql` | Tabelas do banco (já aplicadas no projeto) |
| `publicar.bat` / `publicar.sh` | Enviam as mudanças para o GitHub, e a Vercel atualiza sozinha |

## Publicar uma mudança

Windows: dê dois cliques em `publicar.bat` ou rode no terminal:

    publicar.bat "o que mudou"

Mac ou Linux:

    ./publicar.sh "o que mudou"

Em cerca de um minuto o site é atualizado. No celular, feche e abra o aplicativo duas vezes para pegar a versão nova.

## Banco de dados

- Cada linha de `documentos` guarda um mês de lançamentos (`m_AAAA-MM`) ou as configurações (`cfg`).
- O aplicativo não tem permissão para apagar linhas. As 30 versões anteriores de cada documento ficam em `documentos_historico`.
- A chave `anon` que aparece no `index.html` é pública por desenho. A proteção vem das regras de acesso (RLS) do `schema.sql`.
- **Nunca coloque neste repositório a chave `service_role`, senhas ou tokens.**

## Instalar no celular

- **Android (Chrome):** menu ⋮ → Instalar aplicativo.
- **iPhone (Safari):** Compartilhar → Adicionar à Tela de Início.

## Backup

No sistema: Contas → Baixar backup. O plano gratuito do Supabase não faz backup automático e pausa o projeto após uma semana sem uso.
