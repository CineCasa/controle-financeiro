// Constantes gerais, listas de bancos, categorias e chaves públicas.
const $=s=>document.querySelector(s);
const PG=['Painel','Lançamentos','Relatório','Contas','Planejamento','Investimentos','Configurações','Início'];
const TIPOS=['Despesa','Compra no cartão','Receita','Investimento','Transferência','Saldo de abertura'];
const KEY={Despesa:'cats',Receita:'rec',Investimento:'inv','Transferência':'trf','Saldo de abertura':'abr','Compra no cartão':'cats'};
const FORMAS=['Pix','Débito','Crédito','Dinheiro','Boleto'];
const CONTAS=['Banco Inter','Nubank PF','Nubank PJ','Sicredi','C6 Bank','Mercado Pago'];
const SB_URL='https://llqtayvssjsocqagncle.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxscXRheXZzc2pzb2NxYWduY2xlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODQ2MzYsImV4cCI6MjExMjg2MDYzNn0.YQbs_R0tdT4Y7jXjc9NjXjBufxDvAz8dybojpGSCxag';
const baixar={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click()}};
const TRAD=['Caixa Econômica Federal','Bradesco','Itaú Unibanco','Banco do Brasil','Santander Brasil','Sicredi','Sicoob'],
DIGI=['Nubank','Mercado Pago','PicPay','Banco Inter','C6 Bank','PagBank','99Pay','Neon','BTG Pactual','Banco Pan'],
CORR_NAC=['XP Investimentos','Rico','Clear','BTG Pactual','NuInvest (Nubank)','Banco Inter','íon Itaú','Ágora Investimentos','Toro Investimentos','Genial Investimentos','Órama','C6 Invest (C6 Bank)','BB Investimentos','Santander Corretora','Safra Corretora'],
CORR_INT=['Avenue','Nomad','Interactive Brokers','Charles Schwab','Vest','Stake','Passfolio','Webull','eToro','XM','XTB','Pepperstone','IC Markets'],
PADRAO=['Banco Inter','Nubank PF','Nubank PJ','Sicredi','C6 Bank','Mercado Pago'],
PESSOAIS={Despesa:['Parcela da moto','Anelize','Minha Mãe','Acordo Nubank PF','Acordo Nubank PJ','Bar do Di','Clau - Empréstimos','Sérgio Angeleli Moto','Shopee','Parcela Pagaleve','Loja Torra Torra','Hot Point','Fatura do Cartão Mercado Pago'],Receita:['Escritório Jaraguá','Valérios Materiais Elétricos','PiraLentes','Mercadinho do Bebê','Clube de Campo','Uber']},
GRUPOS={
Despesa:{'Moradia e Contas da Casa':['Aluguel','Prestação / Financiamento do imóvel','Condomínio','IPTU','Energia elétrica','Água e esgoto','Gás','Internet residencial','Telefonia móvel / Celular','Manutenção e reformas','Móveis e eletrodomésticos','Artigos de limpeza e utilidades domésticas'],
'Alimentação':['Supermercado / Mercearia','Açougue / Peixaria','Feira / Hortifrúti','Padaria / Lanches / Cafés','Restaurantes','Delivery (iFood, Rappi, etc.)'],
'Transporte e Veículos':['Combustível','Transporte por aplicativo / Táxi','Transporte público','Prestação / Financiamento de veículo','Seguro do veículo','IPVA e Licenciamento','Manutenção, revisões e peças','Estacionamento e pedágio','Multas'],
'Saúde e Bem-Estar':['Plano de saúde / Odontológico','Farmácia / Medicamentos','Consultas médicas e terapias','Exames laboratoriais e de imagem','Academia / Atividade física'],
'Educação':['Mensalidade escolar / Faculdade / Pós-graduação','Cursos livres, idiomas e treinamentos','Livros e material escolar'],
'Lazer, Assinaturas e Entretenimento':['Streaming de vídeo e música','Cinema, teatro, shows e eventos','Viagens, passagens e hospedagem','Bares e vida noturna','Jogos, hobbies e apostas'],
'Vestuário e Cuidados Pessoais':['Roupas','Calçados e acessórios','Salão de beleza, barbearia e estética','Higiene pessoal e cosméticos'],
'Obrigações Financeiras e Impostos':['Fatura de cartão de crédito','Parcelamentos e acordos de dívida','Empréstimos e financiamentos pessoais','Imposto de Renda e tributos','Tarifas bancárias e anuidades','Seguros (vida, residencial)','Pensão alimentícia'],
'Outros / Família e Pets':['Pets (ração, veterinário, banho e tosa)','Presentes e datas comemorativas','Doações e contribuições','Serviços domésticos (diarista, lavanderia)','Imprevistos / Emergências','Outras despesas']},
Receita:{'Trabalho Formal e Benefícios (CLT / Estatutário)':['Salário / Remuneração mensal','Adiantamento salarial (Vale)','13º Salário','Férias + 1/3 constitucional','Horas extras e adicionais','Comissões e bônus de vendas','PLR (Participação nos Lucros e Resultados)','Vale-alimentação / Vale-refeição','Vale-transporte / Auxílio combustível','Auxílio home office / Outros benefícios'],
'Trabalho Autônomo, Freelancer e Empreendedorismo (PJ / MEI)':['Pró-labore','Distribuição de lucros','Prestação de serviços / Honorários','Trabalhos freelancer / Bicos','Vendas de produtos / Comércio','Consultoria e mentorias','Aulas particulares / Cursos'],
'Investimentos e Rendimentos Financeiros':['Dividendos','Juros S/Capital','Proventos','Rendimentos','Lucro na venda de ativos','Resgate de previdência privada'],
'Patrimônio e Aluguéis':['Aluguel de imóveis','Aluguel por temporada','Arrendamento de terras ou bens','Venda de bens pessoais'],
'Previdência, Governo e Auxílios':['Aposentadoria','Pensão (por morte ou previdenciária)','Auxílios e benefícios sociais','Saque FGTS','Restituição do Imposto de Renda','Reembolso de plano de saúde / médico'],
'Outras Entradas e Receitas Eventuais':['Pensão alimentícia recebida','Reembolso de despesas','Cashback e pontos convertidos','Prêmios e sorteios','Doações, presentes e herança','Empréstimos recebidos','Outras receitas']},
Investimento:{'Investimentos':['Reserva e aportes','Investimento dos filhos','Previdência privada']},
'Transferência':{'Transferências':['Pagamento de fatura','Entre contas']},
'Saldo de abertura':{'Saldo':['Saldo de abertura']}},
RENDA_GRUPOS={clt:[0,4],pj:[1],apos:[4],inv:[2,3]},
SLUG=['painel','lancamentos','relatorio','contas','planejamento','investimentos','configuracoes','inicio'];
