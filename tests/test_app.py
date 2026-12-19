from conftest import nav, lancar, total_contas, painel_saldo, importar

C6 = ("Extrato\nConta;1\n\nData Lançamento,Data Contábil,Título,Descrição,Entrada(R$),Saída(R$),Saldo do Dia(R$)\n"
      "01/12/2026,01/12/2026,Pix recebido,Pix recebido de JOSE,100.00,0.00,\n"
      "02/12/2026,02/12/2026,Débito de Cartão,SUPERMERCADO X  PIRACICABA   BRA,0.00,30.00,\n"
      "02/12/2026,02/12/2026,Débito de Cartão,POSTO Y  PIRACICABA   BRA,0.00,20.00,60.00\n")
INTER = ("Extrato Conta Corrente\n\nData Lançamento;Histórico;Descrição;Valor;Saldo\n"
         "10/12/2026;Crédito Evento B3;* Prov * Dividendos MXRF11;1,50;11,50\n"
         "09/12/2026;Crédito Evento B3;* Prov * Rendimentos HGLG11;2,00;10,00\n")


def test_questionario_perfil_topo_e_contas(browser):
    import conftest
    g = browser.new_page(viewport={"width": 390, "height": 800})
    g.add_init_script("window.claude={use:async()=>null};window.__splashMs=0")
    _it = g.inner_text
    g.inner_text = lambda *a, **k: _it(*a, **k).replace("\xa0", " ")
    g.route("**/fonts.*/**", lambda r: r.abort())
    g.goto(conftest.URL)
    g.check('[name=trat][value="Sra."]'); g.fill("#obnome", "Maria"); g.click("[data-obprox]")
    g.click("[data-obprox]")
    g.check('[data-obi=bancos][value="Nubank"]'); g.fill("#obnova", "Banco Teste"); g.click("[data-obadd=bancos]"); g.click("[data-obprox]")
    g.check('[data-obi=corretoras][value="XP Investimentos"]'); g.click("[data-obprox]")
    g.check('[data-obi=obj][value=economizar]'); g.check('[data-obi=obj][value=dividas]'); g.check('[data-obi=obj][value=investir]'); g.click('[data-obi=obj][value=pfpj]')
    assert "até 3" in g.inner_text("#oberro") and g.locator("[data-obi=obj]:checked").count() == 3
    g.click("[data-obprox]"); g.fill("#obmm", "50000"); g.click("[data-obprox]")
    g.click("[data-obprox]")
    assert "aceite" in g.inner_text("#oberro")
    g.check("#obaceite"); g.click("[data-obprox]")
    assert "Tudo pronto" in g.inner_text("#obc") and "Maria" in g.inner_text("#obc")
    g.click("[data-obfim]")
    assert "Sra. Maria" in g.inner_text("#topo") and g.evaluate("perfil().metaMes") == 50000 and g.evaluate("perfil().metaAno") == 600000
    nav(g, "Lançamentos")
    contas = g.eval_on_selector("#f [name=a]", "e=>[...e.options].map(o=>o.textContent)")
    assert {"Nubank", "Banco Teste", "XP Investimentos"} <= set(contas)
    assert "Bradesco" not in contas
    g.close()


def test_saldos_batem_com_transferencia_e_investimento(pg):
    lancar(pg, "Saldo de abertura", "100000", "Saldo de abertura", "C6 Bank")
    lancar(pg, "Receita", "50000", "Prestação de serviços / Honorários", "C6 Bank")
    lancar(pg, "Investimento", "30000", "Reserva e aportes", "C6 Bank", destino="Banco Inter")
    lancar(pg, "Despesa", "10000", "Aluguel", "C6 Bank")
    assert total_contas(pg) == painel_saldo(pg) == "R$ 1.400,00"
    nav(pg, "Contas")
    assert "R$ 300,00" in pg.inner_text("#v table >> nth=0")


def test_despesa_prevista_nao_mexe_no_saldo_e_pagar_sim(pg):
    lancar(pg, "Saldo de abertura", "50000", "Saldo de abertura", "C6 Bank")
    lancar(pg, "Despesa", "10000", "Energia elétrica", "C6 Bank", pago="")
    assert total_contas(pg) == "R$ 500,00"
    nav(pg, "Relatório"); pg.click("[data-pg]"); pg.fill("#pf [name=p]", "9000"); pg.click("#pf button.p")
    assert total_contas(pg) == "R$ 410,00"
    nav(pg, "Painel")
    assert "R$ 10,00" in pg.inner_text("#v")  # desconto


def test_amortizacao_soma_total_real_e_desconto(pg):
    lancar(pg, "Despesa", "10000", "Prestação / Financiamento de veículo", dia="2027-01-10", pago="", repetir="Parcelado", qtd="4")
    nav(pg, "Lançamentos"); pg.click('[data-novo="Amortização"]')
    pg.select_option("#serie", index=1); pg.select_option("#am [name=k]", "2"); pg.fill("#am [name=p]", "18000")
    assert pg.input_value("#am [name=tot]").replace("\xa0", " ") == "R$ 200,00"
    assert pg.input_value("#am [name=dc]").replace("\xa0", " ") == "R$ 20,00"


def test_importacao_c6_entrada_saida_saldo_e_sem_duplicar(pg, tmp_path):
    f = tmp_path / "c6.csv"; f.write_text(C6, encoding="utf-8")
    importar(pg, f, "C6 Bank")
    nav(pg, "Contas")
    assert "extrato R$ 60,00, sistema R$ 60,00" in pg.inner_text("#v") and "Saldo bate" in pg.inner_text("#v")
    nav(pg, "Relatório"); n = pg.locator("tr[data-l]").count()
    importar(pg, f, "C6 Bank", confirmar=False)
    assert pg.locator("[data-row]").count() == 0
    pg.click("[data-imp] >> nth=0")
    nav(pg, "Relatório")
    assert pg.locator("tr[data-l]").count() == n


def test_rendimentos_com_nome_do_extrato(pg, tmp_path):
    f = tmp_path / "inter.csv"; f.write_text(INTER, encoding="utf-8")
    importar(pg, f, "Banco Inter")
    nav(pg, "Relatório")
    txt = pg.inner_text("#v")
    assert "Dividendos" in txt and "Rendimentos" in txt and "Extra" not in txt
    nav(pg, "Contas")
    assert "Saldo bate" in pg.inner_text("#v")


def test_mes_fechado_bloqueia_alteracoes(pg):
    lancar(pg, "Receita", "10000", "Outras receitas", "C6 Bank")
    nav(pg, "Relatório"); pg.click("[data-fechar]")
    pg.locator("[data-x]").first.click(); pg.locator("[data-x]").first.click()
    assert "fechado" in pg.inner_text("#st")
    assert pg.locator("tr[data-l]").count() == 1


def test_inicio_sem_menu_lateral_e_barra_inferior_no_celular(pg):
    pg.evaluate("ir(7)")
    assert not pg.is_visible("nav") and not pg.is_visible("#bar")
    assert pg.locator(".grade button").count() == 8
    pg.click('.grade [data-ir="1"]')
    barra = pg.inner_text("#barra").replace("\n", " ")
    for n in ["Início", "Lançamentos", "Contas", "Relatório", "Painel"]:
        assert n in barra
    assert not pg.is_visible("#mais")
    pg.click("[data-mais]")
    assert pg.is_visible("#mais") and "Investimentos" in pg.inner_text("#mais")
    pg.click('#mais [data-ir="6"]')
    assert "Aparência" in pg.inner_text("#v")


def test_rascunho_e_sair_salvam(pg):
    nav(pg, "Lançamentos")
    pg.select_option("#f [name=t]", "Receita"); pg.fill("#f [name=v]", "12345")
    nav(pg, "Painel"); nav(pg, "Lançamentos")
    assert pg.input_value("#f [name=t]") == "Receita" and pg.input_value("#f [name=v]") == "123,45"
    assert not pg.is_visible("#sair")
    pg.evaluate("sair()")
    pg.wait_for_function("document.body.classList.contains('home')")
    assert "salvo" in pg.inner_text("#st").lower()


def test_configuracoes_preferencias_e_avisos(pg):
    nav(pg, "Configurações")
    pg.check('[data-pref=tema][value=claro]')
    assert pg.evaluate("document.documentElement.dataset.tema") == "claro"
    pg.uncheck('[data-avd="10"]')
    assert pg.evaluate("avCfg().dias") == [5, 2, 0]
    pg.fill("#ncn", "Minha categoria"); pg.click("[data-novacat]")
    assert "Minha categoria" in pg.evaluate("cfg().cats")
    nav(pg, "Lançamentos")
    assert "Minha categoria" in pg.eval_on_selector("#f [name=c]", "e=>e.innerText")


def test_login_cadastro_com_confirmar_senha_e_esqueci_senha(browser):
    import conftest
    mock = """window.__r=[];window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),
      signUp:async x=>{__r.push(['signUp',x.email]);return{data:{session:{user:{id:'u'}}},error:null}},
      signInWithPassword:async x=>({data:{},error:{message:'x'}}),
      resetPasswordForEmail:async e=>{__r.push(['reset',e]);return{error:null}}},
      from:()=>({select:async()=>({data:[]}),upsert:async()=>({})})})}"""
    g = browser.new_page(viewport={"width": 390, "height": 800}); g.set_default_timeout(6000)
    g.route("https://cdn.jsdelivr.net/**", lambda r: r.fulfill(body=mock, content_type="application/javascript"))
    g.route("**/fonts.*/**", lambda r: r.abort())
    g.goto(conftest.URL)
    g.click('[data-md="criar"]'); g.fill("[name=email]", "a@b.co"); g.fill("[name=senha]", "12345678"); g.fill("[name=senha2]", "87654321"); g.click("#login .p")
    assert "não são iguais" in g.inner_text("#lerro")
    g.fill("[name=senha2]", "12345678"); g.click("#login .p")
    g.wait_for_selector("#ob")
    assert g.evaluate("__r")[0] == ["signUp", "a@b.co"]
    g.close()


def test_mensagens_nao_repetem_e_saudacao(browser):
    import conftest
    g = browser.new_page(); g.set_default_timeout(6000)
    g.add_init_script("window.claude={use:async()=>null};window.__splashMs=0")
    g.route("**/fonts.*/**", lambda r: r.abort())
    g.goto(conftest.URL); g.click("[data-obpular]")
    g.evaluate("save('cfg',{...cfg(),perfil:{v:1,trat:'Sr.',nome:'Paulo',renda:[],bancos:['Nubank'],corretoras:[],obj:[],metaMes:0,metaAno:0,aceite:'x'}})")
    vistas = set()
    for _ in range(len(g.evaluate("MSGS"))):
        m = g.evaluate("proxMsg('incent')")
        assert m["id"] not in vistas
        vistas.add(m["id"])
    assert len(vistas) == g.evaluate("MSGS.length")
    g.evaluate("sessionStorage.removeItem('saudou')"); g.evaluate("saudar()"); g.wait_for_selector("#md:not([hidden])")
    txt = g.inner_text("#md")
    assert any(x in txt for x in ["Bom dia, Paulo", "Boa tarde, Paulo", "Boa noite, Paulo"])
    g.close()


def test_medalhas_no_topo_do_relatorio_e_trofeu(pg):
    pg.evaluate("save('cfg',{...cfg(),perfil:{v:1,trat:'Você',nome:'Ana',renda:[],bancos:['C6 Bank'],corretoras:[],obj:[],metaMes:10000,metaAno:100000,aceite:'x'}})")
    for m in ["2025-01", "2025-02", "2025-03"]:
        lancar(pg, "Receita", "30000", "Outras receitas", "C6 Bank", dia=m + "-05", pago=m + "-05")
        lancar(pg, "Despesa", "5000" if m != "2025-03" else "29000", "Aluguel", "C6 Bank", dia=m + "-06", pago=m + "-06")
    pg.evaluate("document.querySelector('#mes').value='2025-06'")
    nav(pg, "Relatório")
    topo = pg.inner_text("#v").split("Lançamentos do mês")[0]
    assert "Medalhas de 2025" in topo and "2 de 12 medalhas" in topo
    lancar(pg, "Receita", "900000", "Outras receitas", "C6 Bank", dia="2025-04-05", pago="2025-04-05")
    nav(pg, "Relatório")
    assert "Troféu de 2025" in pg.inner_text("#v") and "Parabéns" in pg.inner_text("#v")


def test_isolamento_chaves_por_usuario(pg):
    pg.evaluate("window.UID='aaa'"); k1 = pg.evaluate("RK()")
    pg.evaluate("window.UID='bbb'"); k2 = pg.evaluate("RK()")
    assert k1 != k2 and "aaa" in k1 and "bbb" in k2


MOCK_BASE = """window.__opts=null;window.__rpc=[];window.supabase={createClient:(u,k,o)=>{window.__opts=o;return{auth:{
  getSession:async()=>({data:{session:window.__sessao||null}}),signInWithPassword:async()=>({data:{},error:{message:'x'}}),
  signOut:async()=>({}),resetPasswordForEmail:async()=>({error:null})},
  rpc:async n=>{__rpc.push(n);return{error:null}},
  from:t=>({select:()=>{const r=Promise.resolve({data:t=='backup_semanal'?[{semana:'2026-12-13'}]:[]});r.order=()=>r;r.eq=()=>({maybeSingle:async()=>({data:{dados:{'m_2026-12':{items:[]}}}})});return r},
   upsert:async()=>({}),delete:()=>({eq:async()=>({})})})}}}"""


def pagina_supabase(browser, logado):
    import conftest
    g = browser.new_page(viewport={"width": 390, "height": 780}); g.set_default_timeout(6000)
    g.add_init_script(f"window.__splashMs=0;window.__sessao={'{user:{id:\"u1\"}}' if logado else 'null'};")
    g.route("https://cdn.jsdelivr.net/npm/@supabase/**", lambda r: r.fulfill(body=MOCK_BASE, content_type="application/javascript"))
    g.route("**/fonts.*/**", lambda r: r.abort())
    g.errors = []; g.on("pageerror", lambda e: g.errors.append(str(e)))
    g.goto(conftest.URL)
    return g


def test_login_sem_nada_no_topo_erro_no_meio_e_sem_rolagem_horizontal(browser):
    g = pagina_supabase(browser, False)
    g.wait_for_selector("#login")
    for sel in ["#topo", "#sair", "#mes", "#csv", "#st", "header", "#bar"]:
        assert not g.is_visible(sel), sel
    assert g.evaluate("document.documentElement.scrollWidth <= innerWidth")
    g.fill("[name=email]", "a@b.co"); g.fill("[name=senha]", "errada"); g.click("#login .p")
    g.wait_for_function("document.querySelector('#lerro').textContent.length>0")
    box = g.eval_on_selector(".lg", "e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom,innerHeight]}")
    err = g.eval_on_selector("#lerro", "e=>{const r=e.getBoundingClientRect();return r.top}")
    assert box[0] > 40 and box[0] < err < box[1] and err < box[2]
    assert "incorretos" in g.inner_text("#lerro")
    g.close()


def test_manter_logado_escolhe_onde_guardar_a_sessao(browser):
    g = pagina_supabase(browser, False)
    g.wait_for_selector("#login")
    assert g.is_checked("[name=manter]")
    g.uncheck("[name=manter]"); g.fill("[name=email]", "a@b.co"); g.fill("[name=senha]", "x"); g.click("#login .p")
    g.wait_for_function("localStorage.getItem('caixa-manter')==='0'")
    g.evaluate("__opts.auth.storage.setItem('sb-x-auth-token','1')")
    assert g.evaluate("sessionStorage.getItem('sb-x-auth-token')") == "1" and g.evaluate("localStorage.getItem('sb-x-auth-token')") is None
    g.evaluate("localStorage.setItem('caixa-manter','1');__opts.auth.storage.setItem('sb-y-auth-token','2')")
    assert g.evaluate("localStorage.getItem('sb-y-auth-token')") == "2"
    g.close()


def test_excluir_conta_nao_trava_com_texto_errado(browser):
    g = pagina_supabase(browser, True)
    g.wait_for_selector("#ob:not([hidden])"); g.click("[data-obpular]")
    g.evaluate("save('cfg',{...cfg(),perfil:{v:1,trat:'Você',nome:'Ana',renda:[],bancos:['C6 Bank'],corretoras:[],obj:[],metaMes:0,metaAno:0,aceite:'x'}})")
    g.evaluate("ir(6)"); g.click("[data-apagar]")
    g.fill("#ex [name=t]", "excluiir"); g.click("#ex button")
    assert "Digite EXCLUIR" in g.inner_text("#exm") and g.evaluate("__rpc.length") == 0
    g.fill("#ex [name=t]", "excluir"); g.click("#ex button")
    g.wait_for_function("document.querySelector('#mc').innerText.includes('Conta excluída')")
    assert g.evaluate("__rpc") == ["apagar_minha_conta"]
    g.close()


def test_pdf_backups_e_avisos_na_configuracao(browser, tmp_path):
    import conftest
    g = pagina_supabase(browser, True)
    g.route("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/**", lambda r: r.fulfill(path="/home/claude/vp/node_modules/jspdf/dist/jspdf.umd.min.js", content_type="application/javascript"))
    g.route("https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/**", lambda r: r.fulfill(path="/home/claude/vp/node_modules/jspdf-autotable/dist/jspdf.plugin.autotable.min.js", content_type="application/javascript"))
    g.wait_for_selector("#ob:not([hidden])"); g.click("[data-obpular]")
    g.evaluate("save('cfg',{...cfg(),perfil:{v:1,trat:'Você',nome:'Ana',renda:[],bancos:['C6 Bank'],corretoras:[],obj:[],metaMes:0,metaAno:0,aceite:'x'},pj:['C6 Bank']})")
    g.evaluate("save('m_2026-12',{items:[{id:'a',t:'Receita',c:'Prestação de serviços / Honorários',v:100000,d:'2026-12-05',pd:'2026-12-05',s:'Pago',a:'C6 Bank'},{id:'b',t:'Despesa',c:'Aluguel',v:30000,d:'2026-12-06',pd:'2026-12-06',s:'Pago',a:'C6 Bank'}]})")
    g.evaluate("document.querySelector('#mes').value='2026-12';ir(2)")
    with g.expect_download() as d:
        g.select_option("#pdfesc", "pj"); g.click("[data-pdf]")
    caminho = tmp_path / "r.pdf"; d.value.save_as(caminho)
    dados = caminho.read_bytes()
    assert dados.startswith(b"%PDF") and len(dados) > 1500 and d.value.suggested_filename == "relatorio-2026-12-pj.pdf"
    g.evaluate("ir(6)")
    g.wait_for_function("document.querySelector('#bks').innerText.includes('13/12/26')")
    assert "Avisos no celular" in g.inner_text("#v")
    g.click("[data-rbk]"); g.wait_for_selector("#md:not([hidden]) [data-sim]")
    assert "Restaurar backup de 13/12/26" in g.inner_text("#md")
    g.close()
