# Visor Finances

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
| `tests/` e `.github/workflows/ci.yml` | Testes automáticos: rodam a cada envio ao GitHub |
| `.github/workflows/keepalive.yml` | Chama o banco 2 vezes por semana para o Supabase gratuito não pausar |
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

## Testes

Antes de publicar uma mudança, rode (precisa de Python):

    pip install pytest playwright && playwright install chromium
    pytest tests -q

O GitHub também roda esses testes sozinho a cada envio. Se algum falhar, não publique.

## Usuários

Cada pessoa cria conta (e-mail, senha e confirmação), pode recuperar a senha e responde ao questionário (tratamento, nome, bancos, corretoras, objetivo e aceite da política de privacidade). Em Configurações ela edita o perfil, baixa os dados e exclui a conta. O sistema nunca pede senha de banco ou cartão e não se conecta a contas bancárias.

## Supabase: ajustes no painel (uma vez)

1. Authentication → URL Configuration: *Site URL* = `https://visorfinances.vercel.app` e o mesmo endereço em *Redirect URLs*.
2. Authentication → Providers → Email: desligue **Confirm email**, para entrar sem confirmar o e-mail.
3. Para o link de **esqueci a senha** chegar a qualquer pessoa, configure um SMTP próprio em Authentication → SMTP Settings (por exemplo Resend ou Brevo, ambos com plano gratuito). O e-mail padrão do Supabase só envia para membros da sua equipe e no máximo 2 por hora.

## Abertura e mensagens

- Ao abrir, uma tela verde (#01582B) mostra a saudação do horário, o nome do sistema, uma barra de 0 a 100% e o aviso de que o sistema não acessa conta bancária nem senhas. A tela de login só aparece depois dela.
- No celular instalado, a tela de abertura do sistema operacional usa o verde do logotipo (`background_color` do `manifest.webmanifest`).
- Ao concluir o questionário, o usuário vê uma lição de educação financeira. A cada login, vê saudação, uma mensagem de incentivo com crédito e o andamento da meta de economia. Cada mensagem só reaparece depois que todas as outras foram exibidas (lista `MSGS` em `index.html`).
- Medalhas mensais e troféu anual aparecem no topo do Relatório.

## Organização do código

O sistema é dividido por área, em arquivos pequenos:

| Arquivo | Conteúdo |
|---|---|
| `css/estilo.css` | Visual |
| `js/00-logo.js` … `js/14-boot.js` | Código por área (núcleo, categorias, importação, relatórios, mensagens, perfil, login, extras, menus, desenho das telas, eventos, inicialização) |
| `template.html` | Esqueleto da página |
| `tools/build.py` | Monta o `index.html` (e o arquivo único `out/caixa.html`) |

**Não edite o `index.html` à mão.** Altere os arquivos de `js/` e `css/` e rode `python3 tools/build.py web`. O `publicar.sh` e o `publicar.bat` já fazem isso antes de enviar. Os arquivos de `js/` compartilham as mesmas variáveis (ainda não são módulos isolados), e a ordem de carga está em `js/ordem.json`.

## Avisos no celular, backups e PDF

- **Avisos:** cada pessoa ativa em Configurações. Uma função do Supabase (`supabase/functions/avisos`) roda todo dia às 8h de Brasília e envia a notificação, mesmo com o aplicativo fechado. No iPhone é preciso instalar o aplicativo na Tela de Início.
- **Backups:** todo domingo o banco guarda uma cópia dos dados de cada pessoa, por 12 semanas, e o usuário restaura em Configurações.
- **PDF:** Relatório → "Baixar PDF do mês", com filtro de contas PJ, PF ou todas.
