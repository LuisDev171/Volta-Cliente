/* =====================================================
   Volta Cliente | interface
   Abas: Painel, Clientes, Ajustes. Sheets: cliente, visita, detalhe.
   ===================================================== */
(function () {
  var D = Dados, db = D.db, $ = function (id) { return document.getElementById(id); }, esc = D.esc, money = D.money;
  var st = { tab: "painel", ym: D.hoje().slice(0, 7), filtro: "todos", busca: "" };
  var ICON = {
    painel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v3"/>',
    clientes: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 20c.6-3.6 3-5.5 6.2-5.5s5.6 1.9 6.2 5.5"/><path d="M16 5.5a3.2 3.2 0 010 6M18 14.8c1.8.7 3 2.4 3.4 5.2"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'
  };
  var NOMES = { painel: "Painel", clientes: "Clientes", ajustes: "Ajustes" };
  function ico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + "</svg>"; }
  function toast(m) { var t = $("toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2600); }
  function numero(v) { var s = String(v == null ? "" : v).trim(); if (!s) return 0; if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", "."); var n = parseFloat(s); return n >= 0 ? n : 0; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function nv(n) { return n ? (n % 1 ? n.toFixed(2) : String(n)).replace(".", ",") : ""; }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function mesBar() { return '<div class="datebar"><button type="button" class="arrow" data-m="-1" aria-label="Mês anterior">‹</button><div class="dt">' + cap(D.mesNome(st.ym)) + '</div><button type="button" class="arrow" data-m="1" aria-label="Próximo mês">›</button></div>'; }
  function tagSt(c) {
    var s = D.situacao(c);
    if (s.k === "atrasado") return '<span class="tag late">Atrasado ' + plural(s.atraso, "dia", "dias") + "</span>";
    if (s.k === "perdido") return '<span class="tag gone">Sumiu há ' + plural(s.dias, "dia", "dias") + "</span>";
    if (s.k === "breve") return '<span class="tag soon">Volta em ' + plural(Math.max(0, -s.atraso), "dia", "dias") + "</span>";
    if (s.k === "ok") return '<span class="tag ok">Em dia</span>';
    return '<span class="tag">Sem visita</span>';
  }
  function linhaInfo(c) {
    var u = D.ultima(c), s = D.situacao(c);
    return (u ? "Última visita há " + plural(s.dias, "dia", "dias") : "Nenhuma visita registrada") + " · volta a cada " + (c.intervalo || 30) + " dias" + (c.contatoEm ? " · chamado há " + plural(D.difDias(D.hoje(), c.contatoEm), "dia", "dias") : "");
  }
  function cardCli(c, extra) {
    var s = D.situacao(c);
    return '<div class="al ' + s.k + '"><button type="button" data-abre="' + c.id + '" style="all:unset;cursor:pointer;display:flex;flex-direction:column;gap:6px"><span class="al-top"><b>' + esc(c.nome) + '</b><span class="v">' + (c.servico ? esc(c.servico) : "") + '</span></span><span class="sub-l">' + linhaInfo(c) + "</span><span>" + tagSt(c) + "</span></button>" + (extra ? '<div class="acts">' + extra + "</div>" : "") + "</div>";
  }
  function btnWa(c, tipo, rot, cls) { return '<button type="button" class="btn small ' + (cls || "primary") + '" data-wa="' + c.id + '" data-tipo="' + tipo + '">' + rot + "</button>"; }

  /* ---------- painel ---------- */
  function viewPainel() {
    var r = D.resumo(st.ym), p = db.perfil;
    var seg = ["ok", "breve", "atrasado", "perdido"].map(function (k) { return '<i class="f-' + k + '" style="flex-grow:' + (r[k] || 0) + ';flex-basis:0" title="' + D.ROT[k] + '"></i>'; }).join("");
    var chamar = db.clientes.filter(function (c) { var k = D.situacao(c).k; return k === "atrasado" || k === "perdido"; })
      .sort(function (a, b) { var ka = D.situacao(a), kb = D.situacao(b); return (ka.k === "atrasado" ? 0 : 1) - (kb.k === "atrasado" ? 0 : 1) || kb.atraso - ka.atraso; });
    var aniv = db.clientes.filter(function (c) { var d = D.diasParaAniv(c); return d !== null && d <= 7; }).sort(function (a, b) { return D.diasParaAniv(a) - D.diasParaAniv(b); });
    var breve = db.clientes.filter(function (c) { return D.situacao(c).k === "breve"; });
    var perigo = r.atrasado + r.perdido;
    return (!p.nome ? '<section class="card perfilcard"><h2>Complete seus dados</h2><p class="help">O nome do seu negócio entra nas mensagens enviadas aos clientes.</p><button type="button" class="btn dark" data-tab="ajustes">Preencher agora</button></section>' : "") +
      mesBar() + '<section class="card hero"><span class="lbl">Recebido em ' + D.mesNome(st.ym) + '</span><div class="big">' + money(r.receita) + '</div><div class="funil" role="img" aria-label="Clientes por situação de retorno">' + (r.total ? seg : "") + '</div><p>' + plural(r.total, "cliente", "clientes") + " · " + plural(perigo, "precisa ser chamado", "precisam ser chamados") + "</p>" +
      '<div class="legenda" style="color:#CBD6DA"><span><i class="f-ok"></i>' + r.ok + ' em dia</span><span><i class="f-breve"></i>' + r.breve + ' voltam em breve</span><span><i class="f-atrasado"></i>' + r.atrasado + ' atrasados</span><span><i class="f-perdido"></i>' + r.perdido + " sumiram</span></div></section>" +
      '<div class="pills"><div class="pill"><b>' + r.visitas + "</b><span>Atendimentos</span></div><div class=\"pill\"><b>" + money(r.ticket) + "</b><span>Ticket médio</span></div><div class=\"pill\"><b>" + r.recuperados + "</b><span>Voltaram</span></div></div>" +
      '<h2 style="font-size:18px">Chame hoje</h2>' + (chamar.length ? '<div class="list">' + chamar.map(function (c) { return cardCli(c, btnWa(c, "sumiu", "Chamar no WhatsApp") + '<button type="button" class="btn small" data-visita="' + c.id + '">Registrar visita</button>'); }).join("") + "</div>" : '<div class="card empty">' + (db.clientes.length ? "Ninguém atrasado. Seus clientes estão em dia! 🎉" : "Cadastre seus clientes em Clientes, ou carregue dados de exemplo em Ajustes.") + "</div>") +
      (aniv.length ? '<h2 style="font-size:18px">Aniversários da semana</h2><div class="list">' + aniv.map(function (c) { var d = D.diasParaAniv(c); return '<div class="al ok"><span class="al-top"><b>' + esc(c.nome) + '</b><span class="v">' + c.nasc + '</span></span><span class="sub-l">' + (d === 0 ? "É hoje! 🎂" : "Faz aniversário em " + plural(d, "dia", "dias")) + '</span><div class="acts">' + btnWa(c, "aniv", "Parabenizar") + "</div></div>"; }).join("") + "</div>" : "") +
      (breve.length ? '<h2 style="font-size:18px">Voltam em breve</h2><div class="list">' + breve.map(function (c) { return cardCli(c); }).join("") + "</div>" : "") +
      '<button type="button" class="btn primary fab" id="novo">+ Novo cliente</button>';
  }

  /* ---------- clientes ---------- */
  function viewClientes() {
    var q = st.busca.trim().toLowerCase(), f = st.filtro;
    var l = db.clientes.filter(function (c) {
      var k = D.situacao(c).k, ok = f === "todos" || (f === "ok" && (k === "ok" || k === "breve" || k === "novo")) || f === k;
      return ok && (!q || (c.nome + " " + (c.servico || "")).toLowerCase().indexOf(q) > -1);
    }).sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); });
    return '<h1 style="font-size:24px">Clientes</h1><input class="search" id="busca" type="search" placeholder="Buscar por nome ou serviço" value="' + esc(st.busca) + '" aria-label="Buscar cliente">' +
      '<div class="chips" role="group" aria-label="Filtro">' + [["todos", "Todos"], ["ok", "Em dia"], ["atrasado", "Atrasados"], ["perdido", "Sumiram"]].map(function (c) { return '<button type="button" class="chip" data-f="' + c[0] + '" aria-pressed="' + (f === c[0]) + '">' + c[1] + "</button>"; }).join("") + "</div>" +
      (l.length ? '<div class="list">' + l.map(function (c) { return cardCli(c); }).join("") + "</div>" : '<div class="card empty">' + (db.clientes.length ? "Nenhum cliente neste filtro." : "Nenhum cliente ainda. Toque em “Novo cliente”.") + "</div>") +
      '<button type="button" class="btn primary fab" id="novo">+ Novo cliente</button>';
  }

  /* ---------- ajustes ---------- */
  function viewAjustes() {
    var p = db.perfil;
    return '<h1 style="font-size:24px">Ajustes</h1><form class="card" id="fPerfil"><h2 style="font-size:17px">Seu negócio</h2>' +
      '<div class="field"><label for="p-n">Nome do negócio</label><input id="p-n" maxlength="60" value="' + esc(p.nome) + '" placeholder="Ex.: Studio Bela Vista"></div>' +
      '<div class="field"><label for="p-f">WhatsApp do negócio</label><input id="p-f" inputmode="tel" maxlength="15" value="' + esc(p.fone) + '" placeholder="(12) 99999-9999"></div>' +
      '<h2 style="font-size:17px">Mensagens prontas</h2><p class="help">Use {nome}, {negocio} e {servico}. O app troca pelos dados de cada cliente.</p>' +
      [["sumiu", "Cliente sumiu"], ["pos", "Pós-atendimento"], ["aniv", "Aniversário"]].map(function (m) { return '<div class="field"><label for="m-' + m[0] + '">' + m[1] + '</label><textarea id="m-' + m[0] + '" style="min-height:96px" maxlength="400">' + esc(p.msg[m[0]]) + "</textarea></div>"; }).join("") +
      '<div class="err" id="p-e"></div><button class="btn primary block" type="submit">Salvar</button></form>' +
      '<section class="card"><h2 style="font-size:17px">Cópia de segurança</h2><p class="help">Seus dados ficam neste aparelho. Baixe uma cópia de vez em quando e restaure em outro aparelho se precisar.</p><div class="row"><button type="button" class="btn" id="exp">Baixar cópia</button><button type="button" class="btn" id="imp">Restaurar</button></div></section>' +
      '<section class="card"><h2 style="font-size:17px">Dados de exemplo</h2><p class="help">Carrega clientes de exemplo para você conhecer o app.</p><button type="button" class="btn" id="demo">Carregar exemplo</button><button type="button" class="btn danger" id="limpar">Apagar todos os dados</button></section>';
  }

  /* ---------- sheets ---------- */
  function sheetCliente(id) {
    var c = id ? D.achar(id) : D.novo();
    return '<h2 id="sh-t">' + (id ? "Editar cliente" : "Novo cliente") + '</h2><form id="fCli" data-id="' + (id || "") + '" style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="field"><label for="c-n">Nome</label><input id="c-n" required maxlength="80" value="' + esc(c.nome) + '"></div>' +
      '<div class="field"><label for="c-f">WhatsApp</label><input id="c-f" inputmode="tel" maxlength="15" value="' + esc(c.fone) + '" placeholder="(12) 99999-9999"></div>' +
      '<div class="field"><label for="c-s">Serviço de sempre</label><input id="c-s" maxlength="60" value="' + esc(c.servico) + '" placeholder="Ex.: Corte e escova"></div>' +
      '<div class="row"><div class="field"><label for="c-i">Volta a cada (dias)</label><input id="c-i" inputmode="numeric" maxlength="3" value="' + (c.intervalo || 30) + '"></div><div class="field"><label for="c-a">Aniversário (dia/mês)</label><input id="c-a" inputmode="numeric" maxlength="5" value="' + esc(c.nasc) + '" placeholder="dd/mm"></div></div>' +
      '<div class="field"><label for="c-o">Observações</label><textarea id="c-o" style="min-height:70px" maxlength="300">' + esc(c.obs) + "</textarea></div>" +
      (id ? "" : '<div class="field"><label for="c-u">Quando veio pela última vez? (opcional)</label><input id="c-u" type="date" max="' + D.hoje() + '"></div>') +
      '<div class="err" id="c-e"></div><button class="btn primary block" type="submit">Salvar cliente</button><button type="button" class="btn block" data-fecha>Cancelar</button></form>';
  }
  function sheetVisita(id) {
    var c = D.achar(id);
    return '<h2 id="sh-t">Registrar visita</h2><p class="help">' + esc(c.nome) + '</p><form id="fVis" data-id="' + id + '" style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="row"><div class="field"><label for="v-d">Data</label><input id="v-d" type="date" required value="' + D.hoje() + '" max="' + D.hoje() + '"></div><div class="field"><label for="v-v">Valor (R$)</label><input id="v-v" inputmode="decimal" placeholder="0,00"></div></div>' +
      '<div class="field"><label for="v-s">Serviço</label><input id="v-s" maxlength="60" value="' + esc(c.servico) + '"></div>' +
      '<div class="err" id="v-e"></div><button class="btn primary block" type="submit">Salvar visita</button><button type="button" class="btn block" data-fecha>Cancelar</button></form>';
  }
  function sheetDetalhe(id) {
    var c = D.achar(id), s = D.situacao(c), vs = c.visitas.slice().reverse();
    return '<h2 id="sh-t">' + esc(c.nome) + '</h2><p>' + tagSt(c) + '</p><p class="help">' + linhaInfo(c) + "<br>Total gasto: <b>" + money(D.gasto(c)) + "</b> em " + plural(c.visitas.length, "visita", "visitas") + (c.fone ? "<br>" + esc(c.fone) : "") + (c.obs ? "<br>" + esc(c.obs) : "") + "</p>" +
      '<div class="acts" style="flex-direction:column"><button type="button" class="btn primary" data-visita="' + id + '">Registrar visita</button><div class="row">' + btnWa(c, s.k === "atrasado" || s.k === "perdido" ? "sumiu" : "pos", s.k === "atrasado" || s.k === "perdido" ? "Chamar" : "Pós-visita", "") + btnWa(c, "aniv", "Parabéns", "") + "</div></div>" +
      (vs.length ? '<h3 style="font-size:15px;margin-top:6px">Histórico</h3><div class="hist">' + vs.map(function (v) { return "<div><span>" + D.fmt(v.data) + " · " + esc(v.servico || "Atendimento") + "</span><b>" + money(v.valor) + "</b></div>"; }).join("") + "</div>" : "") +
      '<div class="row" style="margin-top:8px"><button type="button" class="btn" data-edita="' + id + '">Editar</button><button type="button" class="btn danger" data-del="' + id + '">Excluir</button></div><button type="button" class="btn block" data-fecha>Fechar</button>';
  }

  /* ---------- render ---------- */
  function render() {
    db = D.db;
    var body = st.tab === "painel" ? viewPainel() : st.tab === "clientes" ? viewClientes() : viewAjustes();
    var p = db.perfil, pend = db.clientes.filter(function (c) { var k = D.situacao(c).k; return k === "atrasado" || k === "perdido"; }).length;
    $("root").innerHTML = '<header class="top"><div class="top-in"><span class="logo" aria-hidden="true"></span><div class="brand">Volta Cliente<small>' + esc(p.nome || "Traga seus clientes de volta") + "</small></div></div></header>" +
      '<div class="shell"><nav class="nav" role="tablist" aria-label="Seções">' + Object.keys(NOMES).map(function (k) { return '<button type="button" role="tab" data-tab="' + k + '" aria-selected="' + (st.tab === k) + '">' + ico(k) + NOMES[k] + (k === "painel" && pend ? '<span class="badge" aria-label="' + pend + ' para chamar">' + pend + "</span>" : "") + "</button>"; }).join("") + '</nav><main class="body">' + body + "</main></div>";
  }
  var lastFocus = null;
  function abre(html) { lastFocus = document.activeElement; $("sheet").innerHTML = html; $("scrim").hidden = false; var f = $("sheet").querySelector("input,button"); if (f) f.focus(); }
  function fecha() { $("scrim").hidden = true; $("sheet").innerHTML = ""; if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} }

  /* ---------- eventos ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-tab],[data-m],[data-f],[data-abre],[data-wa],[data-visita],[data-edita],[data-del],[data-fecha],#novo,#exp,#imp,#demo,#limpar");
    if (!t) { if (e.target.id === "scrim") fecha(); return; }
    var d = t.dataset, id = t.id, c;
    if (d.tab) { st.tab = d.tab; render(); window.scrollTo(0, 0); }
    else if (d.m) { st.ym = D.mesMais(st.ym, +d.m); render(); }
    else if (d.f) { st.filtro = d.f; render(); }
    else if (d.abre) abre(sheetDetalhe(d.abre));
    else if (d.wa) {
      c = D.achar(d.wa);
      if (!D.digitos(c.fone)) { toast("Esse cliente está sem WhatsApp. Toque em Editar."); return; }
      window.open(D.linkWa(c.fone, D.texto(c, d.tipo)), "_blank", "noopener");
      if (d.tipo === "sumiu") { D.contatou(c.id); render(); toast("Marcado como chamado hoje"); }
    }
    else if (d.visita) abre(sheetVisita(d.visita));
    else if (d.edita) abre(sheetCliente(d.edita));
    else if (d.del) { if (confirm("Excluir este cliente e o histórico dele? Não dá para desfazer.")) { D.apagar(d.del); fecha(); render(); toast("Cliente excluído"); } }
    else if (d.fecha !== undefined) fecha();
    else if (id === "novo") abre(sheetCliente());
    else if (id === "exp") { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([D.exportar()], { type: "application/json" })); a.download = "volta-cliente-" + D.hoje() + ".json"; document.body.appendChild(a); a.click(); a.remove(); toast("Cópia baixada"); }
    else if (id === "imp") $("arq").click();
    else if (id === "demo") { D.demo(); render(); toast("Exemplo carregado"); }
    else if (id === "limpar") { if (confirm("Apagar TODOS os dados deste aparelho? Baixe uma cópia antes, se precisar.")) { D.reset(); render(); toast("Dados apagados"); } }
  });
  $("arq").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { try { D.importar(String(r.result)); render(); toast("Cópia restaurada"); } catch (e) { toast("Arquivo inválido"); } };
    r.readAsText(f); this.value = "";
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "busca") { st.busca = t.value; var pos = t.selectionStart; render(); var b = $("busca"); b.focus(); try { b.setSelectionRange(pos, pos); } catch (x) {} return; }
    if (t.id === "p-f" || t.id === "c-f") t.value = D.maskFone(t.value);
    if (t.id === "c-a") t.value = D.maskNasc(t.value);
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target;
    if (f.id === "fCli") {
      var n = $("c-n").value.trim(), iv = parseInt($("c-i").value, 10), na = $("c-a").value.trim(), fone = $("c-f").value;
      if (!n) { $("c-e").textContent = "Informe o nome do cliente."; return; }
      if (fone && D.digitos(fone).length < 10) { $("c-e").textContent = "O WhatsApp precisa ter DDD e número."; return; }
      if (!(iv >= 1 && iv <= 365)) { $("c-e").textContent = "O retorno deve ficar entre 1 e 365 dias."; return; }
      if (na && !D.nascOk(na)) { $("c-e").textContent = "Aniversário no formato dd/mm."; return; }
      var c = f.dataset.id ? D.achar(f.dataset.id) : D.novo();
      c.nome = n; c.fone = fone; c.servico = $("c-s").value.trim(); c.intervalo = iv; c.nasc = na; c.obs = $("c-o").value.trim();
      var u = $("c-u") && $("c-u").value; if (u) c.visitas.push({ data: u, servico: c.servico, valor: 0 });
      D.salvar(c); fecha(); render(); toast("Cliente salvo");
    } else if (f.id === "fVis") {
      var dt = $("v-d").value; if (!dt || dt > D.hoje()) { $("v-e").textContent = "Escolha uma data até hoje."; return; }
      D.visitar(f.dataset.id, { data: dt, valor: numero($("v-v").value), servico: $("v-s").value.trim() }); fecha(); render(); toast("Visita registrada");
    } else if (f.id === "fPerfil") {
      var p = db.perfil; p.nome = $("p-n").value.trim(); p.fone = $("p-f").value.trim();
      ["sumiu", "pos", "aniv"].forEach(function (k) { p.msg[k] = $("m-" + k).value.trim() || D.MSG[k]; });
      D.save(); render(); toast("Dados salvos");
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("scrim").hidden) fecha(); });

  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
