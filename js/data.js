/* =====================================================
   Volta Cliente | dados e regras (salvos no navegador)
   Para a nuvem (várias contas), veja supabase.sql e o README.
   ===================================================== */
var Dados = (function () {
  var K = "volta-cliente-v1";
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hoje() { return iso(new Date()); }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDias(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function difDias(a, b) { return Math.round((parse(a) - parse(b)) / 86400000); }
  function fmt(s) { var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function money(n) { return "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mesNome(ym) { var p = ym.split("-"); return MESES[+p[1] - 1] + " de " + p[0]; }
  function mesMais(ym, n) { var p = ym.split("-"), d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + "-" + pad(d.getMonth() + 1); }
  function digitos(t) { return String(t || "").replace(/\D/g, ""); }
  function foneWa(t) { var d = digitos(t); if (d.length <= 11) d = "55" + d; return d; }
  function maskFone(v) {
    var d = digitos(v).slice(0, 11), o = "";
    if (d.length > 0) o = "(" + d.slice(0, 2);
    if (d.length >= 3) o += ") " + d.slice(2, d.length > 10 ? 7 : 6);
    if (d.length > (d.length > 10 ? 7 : 6)) o += "-" + d.slice(d.length > 10 ? 7 : 6);
    return o;
  }
  function maskNasc(v) { var d = digitos(v).slice(0, 4); return d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d; }
  function nascOk(v) { var m = /^(\d{2})\/(\d{2})$/.exec(v || ""); if (!m) return false; var d = +m[1], mo = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= new Date(2024, mo, 0).getDate(); }
  function primeiro(n) { return String(n || "").trim().split(/\s+/)[0] || ""; }

  var MSG = {
    sumiu: "Oi {nome}, tudo bem? Aqui é do {negocio}. Faz um tempinho que você não aparece por aqui! Quer que eu reserve um horário para {servico}? 😊",
    pos: "Oi {nome}, obrigado pela visita ao {negocio}! Ficou tudo certo com {servico}? Qualquer coisa é só me chamar.",
    aniv: "Oi {nome}! 🎉 Feliz aniversário! Todo o pessoal do {negocio} deseja um dia especial para você. Passa aqui essa semana que temos um mimo."
  };
  function seed() { return { perfil: { nome: "", fone: "", msg: { sumiu: MSG.sumiu, pos: MSG.pos, aniv: MSG.aniv } }, clientes: [] }; }
  var db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(K)); } catch (e) { db = null; }
    if (!db || !db.perfil) db = seed();
    db.clientes = db.clientes || [];
    db.perfil.msg = db.perfil.msg || {}; for (var k in MSG) if (!db.perfil.msg[k]) db.perfil.msg[k] = MSG[k];
    return db;
  }
  function save() { try { localStorage.setItem(K, JSON.stringify(db)); } catch (e) {} }
  load();

  /* ---------- situação do cliente ---------- */
  function ultima(c) { return (c.visitas || []).reduce(function (m, v) { return !m || v.data > m ? v.data : m; }, null); }
  function gasto(c) { return (c.visitas || []).reduce(function (s, v) { return s + (+v.valor || 0); }, 0); }
  function situacao(c) {
    var u = ultima(c), iv = +c.intervalo || 30;
    if (!u) return { k: "novo", dias: 0, atraso: 0 };
    var dias = difDias(hoje(), u), k = "ok";
    if (dias > iv * 2) k = "perdido"; else if (dias > iv) k = "atrasado"; else if (dias >= iv * 0.8) k = "breve";
    return { k: k, dias: dias, atraso: dias - iv, prox: addDias(u, iv) };
  }
  var ROT = { ok: "Em dia", breve: "Volta em breve", atrasado: "Atrasado", perdido: "Sumiu", novo: "Sem visita" };

  /* ---------- clientes e visitas ---------- */
  function novo() { return { id: uid(), nome: "", fone: "", servico: "", intervalo: 30, nasc: "", obs: "", criado: hoje(), visitas: [], contatoEm: null }; }
  function achar(id) { return db.clientes.filter(function (c) { return c.id === id; })[0]; }
  function salvar(c) {
    c = JSON.parse(JSON.stringify(c));
    var i = db.clientes.map(function (x) { return x.id; }).indexOf(c.id);
    if (i < 0) db.clientes.push(c); else db.clientes[i] = c;
    save(); return c;
  }
  function apagar(id) { db.clientes = db.clientes.filter(function (c) { return c.id !== id; }); save(); }
  function visitar(id, v) {
    var c = achar(id); if (!c) return;
    c.visitas.push({ data: v.data, servico: v.servico || c.servico || "", valor: +v.valor || 0 });
    c.visitas.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    if (v.servico && !c.servico) c.servico = v.servico;
    c.contatoEm = null; save(); return c;
  }
  function contatou(id) { var c = achar(id); if (c) { c.contatoEm = hoje(); save(); } }
  function desfazVisita(id, idx) { var c = achar(id); if (c) { c.visitas.splice(idx, 1); save(); } }

  /* ---------- aniversário ---------- */
  function diasParaAniv(c) {
    if (!nascOk(c.nasc)) return null;
    var p = c.nasc.split("/"), h = parse(hoje()), a = new Date(h.getFullYear(), +p[1] - 1, +p[0]);
    if (a < h) a = new Date(h.getFullYear() + 1, +p[1] - 1, +p[0]);
    return Math.round((a - h) / 86400000);
  }

  /* ---------- resumo ---------- */
  function resumo(ym) {
    var r = { receita: 0, visitas: 0, recuperados: 0, ticket: 0, ok: 0, breve: 0, atrasado: 0, perdido: 0, novo: 0, total: db.clientes.length };
    db.clientes.forEach(function (c) {
      r[situacao(c).k]++;
      var iv = +c.intervalo || 30, prev = null;
      (c.visitas || []).forEach(function (v) {
        if (v.data.slice(0, 7) === ym) {
          r.receita += +v.valor || 0; r.visitas++;
          if (prev && difDias(v.data, prev) > iv) r.recuperados++;
        }
        prev = v.data;
      });
    });
    r.ticket = r.visitas ? r.receita / r.visitas : 0; return r;
  }

  /* ---------- mensagens ---------- */
  function texto(c, tipo) {
    var t = db.perfil.msg[tipo] || MSG[tipo];
    return t.replace(/\{nome\}/g, primeiro(c.nome)).replace(/\{negocio\}/g, db.perfil.nome || "nosso espaço").replace(/\{servico\}/g, c.servico ? "o seu " + c.servico.toLowerCase() : "o seu atendimento");
  }
  function linkWa(fone, txt) { return "https://wa.me/" + foneWa(fone) + "?text=" + encodeURIComponent(txt); }

  /* ---------- exemplo ---------- */
  function demo() {
    var h = hoje();
    db.perfil.nome = db.perfil.nome || "Studio Bela Vista"; db.perfil.fone = db.perfil.fone || "(12) 99249-8702";
    db.clientes = db.clientes.filter(function (c) { return !c.demo; });
    var L = [
      ["Ana Paula Ribeiro", "Corte e escova", 30, 52, "12/12", [-92, -62, -52], 85], ["Camila Duarte", "Coloração", 45, 55, "", [-130, -90, -55], 190],
      ["Juliana Martins", "Manicure", 15, 16, "02/12", [-45, -30, -16], 45], ["Fernanda Lopes", "Corte", 30, 7, "", [-75, -45, -7], 70],
      ["Patrícia Gomes", "Hidratação", 30, 100, "", [-160, -130, -100], 120], ["Renata Campos", "Corte e escova", 30, 26, "30/11", [-86, -56, -26], 85],
      ["Larissa Duarte", "Manicure", 15, 3, "", [-33, -18, -3], 45], ["Bianca Moraes", "Mechas", 60, 40, "", [-180, -100, -40], 320],
      ["Marina Teixeira", "Corte", 30, 80, "09/12", [-140, -110, -80], 70], ["Gabriela Nunes", "Escova", 20, 14, "", [-54, -34, -14], 60],
      ["Carolina Alves", "Coloração", 45, 120, "", [-250, -170, -120], 190], ["Débora Pires", "Manicure e pedicure", 20, 19, "", [-59, -39, -19], 75]
    ];
    L.forEach(function (x, i) {
      var c = novo(); c.nome = x[0]; c.servico = x[1]; c.intervalo = x[2]; c.nasc = x[4]; c.demo = true;
      c.fone = "(12) 9" + (8000 + i * 137 % 1999) + "-" + (1000 + i * 731 % 8999);
      c.visitas = x[5].map(function (d) { return { data: addDias(h, d), servico: x[1], valor: x[6] }; });
      if (i === 1) c.contatoEm = addDias(h, -2);
      db.clientes.push(c);
    });
    save();
  }
  function exportar() { return JSON.stringify({ app: "volta-cliente", v: 1, em: new Date().toISOString(), dados: db }, null, 1); }
  function importar(txt) {
    var d = JSON.parse(txt); d = d && d.dados ? d.dados : d;
    if (!d || !d.perfil || !Array.isArray(d.clientes)) throw new Error("Arquivo inválido");
    db = d; save(); load();
  }
  function reset() { db = seed(); save(); }

  return {
    get db() { return db; }, load: load, save: save, reset: reset, ROT: ROT, MSG: MSG,
    uid: uid, hoje: hoje, addDias: addDias, difDias: difDias, fmt: fmt, money: money, esc: esc, mesNome: mesNome, mesMais: mesMais, digitos: digitos, maskFone: maskFone, maskNasc: maskNasc, nascOk: nascOk, primeiro: primeiro,
    ultima: ultima, gasto: gasto, situacao: situacao, novo: novo, achar: achar, salvar: salvar, apagar: apagar, visitar: visitar, contatou: contatou, desfazVisita: desfazVisita,
    diasParaAniv: diasParaAniv, resumo: resumo, texto: texto, linkWa: linkWa, demo: demo, exportar: exportar, importar: importar
  };
})();
