import functools, http.server, os, pathlib, threading, pytest
from playwright.sync_api import sync_playwright

# Serve a pasta do projeto (index.html + css/ + js/) num endereço local, como a Vercel faria.
RAIZ = pathlib.Path(os.environ.get("APP_DIR", pathlib.Path(__file__).resolve().parent.parent))


class _Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


_srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Quieto, directory=str(RAIZ)))
threading.Thread(target=_srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{_srv.server_address[1]}/"


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()


@pytest.fixture
def pg(browser, tmp_path):
    """Página nova, sem Supabase (dados só na memória do navegador) e sem o questionário inicial."""
    g = browser.new_page(viewport={"width": 390, "height": 800})
    g.set_default_timeout(6000)
    g.errors = []
    _it = g.inner_text
    g.inner_text = lambda *a, **k: _it(*a, **k).replace("\xa0", " ")
    g.on("pageerror", lambda e: g.errors.append(str(e)))
    g.add_init_script("window.claude={use:async()=>null};window.__splashMs=0")
    g.route("**/fonts.*/**", lambda r: r.abort())
    g.goto(URL)
    g.click("[data-obpular]")
    g.evaluate("document.querySelector('#mes').value='2026-12'")
    yield g
    assert g.errors == []
    g.close()


def nav(g, nome):
    g.evaluate("n=>ir(PG.indexOf(n))", nome)


def lancar(g, tipo, valor, cat=None, conta="Banco Inter", dia="2026-12-01", pago="2026-12-01", destino=None, repetir=None, qtd=None):
    nav(g, "Lançamentos")
    g.select_option("#f [name=t]", tipo)
    g.fill("#f [name=v]", valor)
    if cat:
        g.select_option("#f [name=c]", cat)
    if tipo != "Compra no cartão":
        g.select_option("#f [name=a]", conta)
    if destino:
        g.select_option("#f [name=b]", destino)
    g.fill("#f [name=d]", dia)
    if pago and g.is_visible("#f [name=pd]"):
        g.fill("#f [name=pd]", pago)
    if repetir:
        g.select_option("#f [name=parc]", repetir)
        if qtd:
            g.select_option("#f [name=q]", qtd)
    g.click("#f button.p")


def total_contas(g):
    nav(g, "Contas")
    return g.inner_text("#v table >> nth=0 >> tr:last-child").split("\t")[-1]


def painel_saldo(g):
    nav(g, "Painel")
    return g.inner_text(".two >> nth=0").split("\n")[-1].split("Inclui")[0].strip()


def importar(g, arquivo, conta, confirmar=True):
    nav(g, "Lançamentos")
    g.click('[data-novo="Importar"]')
    g.select_option("#imc", conta)
    g.set_input_files("#ext", str(arquivo))
    g.click("[data-ler]")
    g.wait_for_selector("[data-imp]")
    if confirmar:
        g.click("[data-imp] >> nth=0")
