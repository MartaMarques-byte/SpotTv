/* ===== Dados: episódios e equipa =====
   Para ligar um vídeo do YouTube, coloque o endereço de incorporação em "vid":
   https://www.youtube.com/embed/CODIGO_DO_VIDEO?autoplay=1&rel=0
   (o CODIGO_DO_VIDEO é o que vem depois de youtu.be/ no link do vídeo) */
var EPS = [
  {
    n: "03",
    t: "Entrevista com CoyoteDark",
    s: "Gerente da equipe de staff",
    tp: "Entrevista",
    dt: "",
    url: "",
  },
  {
    n: "02",
    t: "Entrevista com mateurinaldini",
    s: "Gerente da Spot Games",
    tp: "Entrevista",
    dt: "",
    url: "",
  },
  {
    n: "01",
    t: "Apresentação da Equipe",
    s: "Conheça quem faz a Spot TV",
    tp: "Jornal",
    dt: "11/11/2026",
    url: "",
    vid: "https://www.youtube.com/embed/qIcsV88hYfA?autoplay=1&rel=0",
  },
];

/* ===== Programação (lista de episódios) ===== */
var tb = document.getElementById("tb");
tb.innerHTML = EPS.map(function (e, i) {
  return (
    '<tr><td colspan="5"><button class="row" type="button" data-i="' +
    i +
    '" aria-pressed="false"><span class="n d">' +
    e.n +
    "</span><span><b>" +
    e.t +
    '</b></span><span class="tp">' +
    e.tp +
    '</span><span class="dt">' +
    (e.dt || "A definir") +
    '</span><span class="st' +
    (e.url || e.vid ? " on" : "") +
    '">' +
    (e.url || e.vid ? "Assistir" : "Em breve") +
    "</span></button></td></tr>"
  );
}).join("");

/* ===== TV: mostrar o episódio e tocar o vídeo ===== */
var CUR = null;
function pick(i) {
  var e = EPS[i],
    p = document.getElementById("pl");
  document.getElementById("tt").textContent = e.t;
  document.getElementById("ts").textContent = e.s;
  document.getElementById("bn").textContent = e.n;
  document.getElementById("tn").textContent = "Episódio " + e.n;
  CUR = e;
  var ov = document.getElementById("vd");
  if (ov) ov.remove();
  document.querySelector(".lt").hidden = false;
  p.hidden = false;
  p.textContent = e.url || e.vid ? "Assistir" : "Em breve";
  p.href = e.url || "#grade";
  if (e.url) {
    p.target = "_blank";
    p.rel = "noopener";
  } else {
    p.removeAttribute("target");
  }
  document.querySelectorAll(".row").forEach(function (r) {
    r.setAttribute("aria-pressed", String(+r.dataset.i === i));
  });
}
tb.addEventListener("click", function (ev) {
  var r = ev.target.closest(".row");
  if (!r) return;
  pick(+r.dataset.i);
  document.getElementById("sc").scrollIntoView({ block: "center" });
});
pick(
  Math.max(
    0,
    EPS.findIndex(function (e) {
      return e.url || e.vid;
    }),
  ),
);
document.getElementById("pl").addEventListener("click", function (ev) {
  if (!CUR || CUR.url || !CUR.vid) return;
  ev.preventDefault();
  var v = document.createElement("iframe");
  v.id = "vd";
  v.src = CUR.vid;
  v.allow = "autoplay; fullscreen; picture-in-picture";
  v.allowFullscreen = true;
  v.title = CUR.t;
  document.getElementById("sc").appendChild(v);
  this.hidden = true;
  document.querySelector(".lt").hidden = true;
});

/* ===== Tema claro/escuro ===== */
var R = document.documentElement;
try {
  var s = localStorage.getItem("spottv-theme");
  if (s) R.setAttribute("data-theme", s);
} catch (e) {}
document.getElementById("th").addEventListener("click", function () {
  var c =
      R.getAttribute("data-theme") ||
      (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"),
    n = c === "dark" ? "light" : "dark";
  R.setAttribute("data-theme", n);
  try {
    localStorage.setItem("spottv-theme", n);
  } catch (e) {}
});

/* ===== Navegação entre Início e Perguntas ===== */
var HM = document.getElementById("home"),
  PV = document.getElementById("pv");
function route() {
  var v = location.hash === "#perguntas";
  HM.hidden = v;
  PV.hidden = !v;
  if (v) {
    scrollTo(0, 0);
  } else if (location.hash.length > 1) {
    var t = document.getElementById(location.hash.slice(1));
    if (t) t.scrollIntoView();
  }
}
addEventListener("hashchange", route);
route();

/* ===== Formulário de perguntas ===== */
var qe = document.getElementById("qe");
qe.innerHTML =
  EPS.filter(function (e) {
    return e.tp === "Entrevista";
  })
    .map(function (e) {
      return "<option>#" + e.n + " " + e.t + "</option>";
    })
    .join("") + "<option>Outra pauta ou sugestão para a Spot TV</option>";
var DB = null,
  ms = document.getElementById("ms"),
  qq = document.getElementById("qq");
function say(t, c) {
  ms.textContent = t;
  ms.className = c || "";
}
qq.addEventListener("input", function () {
  document.getElementById("qc").textContent = qq.value.length;
});
if (window.claude && claude.use) {
  claude
    .use("db")
    .then(function (d) {
      DB = d;
      return claude.use("user");
    })
    .then(function (u) {
      return u && u.canEdit();
    })
    .then(function (ed) {
      if (ed && DB) watch();
    })
    .catch(function () {});
}
function watch() {
  document.getElementById("rcv").hidden = false;
  var rl = document.getElementById("rl");
  DB.collection("perguntas")
    .orderBy("at", "desc")
    .onSnapshot(
      function (sn) {
        rl.textContent = "";
        if (!sn.docs.length) {
          rl.textContent = "Nenhuma pergunta ainda.";
          return;
        }
        sn.docs.forEach(function (d) {
          var x = d.data(),
            q = document.createElement("div"),
            m = document.createElement("small"),
            p = document.createElement("p");
          q.className = "q";
          m.textContent = x.ep + " | " + x.nick;
          p.textContent = x.q;
          q.appendChild(m);
          q.appendChild(p);
          rl.appendChild(q);
        });
      },
      function () {},
    );
}
document.getElementById("qf").addEventListener("submit", function (ev) {
  ev.preventDefault();
  var n = document.getElementById("qn").value.trim(),
    q = qq.value.trim(),
    b = document.getElementById("qs");
  if (!n) {
    say("Escreva seu nick para podermos citar você no vídeo.", "er");
    return;
  }
  if (q.length < 10) {
    say("Escreva uma pergunta com pelo menos 10 caracteres.", "er");
    return;
  }
  if (!DB) {
    say(
      "O envio não está disponível para você agora. Mande a pergunta pelo Discord.",
      "er",
    );
    return;
  }
  b.disabled = true;
  say("Enviando...");
  DB.collection("perguntas")
    .add({ ep: qe.value, nick: n, q: q, at: Date.now() })
    .then(function () {
      say("Pergunta enviada. Obrigado por participar!", "ok");
      qq.value = "";
      document.getElementById("qc").textContent = "0";
      b.disabled = false;
    })
    .catch(function () {
      say(
        "Não foi possível enviar agora. Tente de novo em instantes ou mande pelo Discord.",
        "er",
      );
      b.disabled = false;
    });
});

/* ===== Faixa de notícias ===== */
var NEWS = [
  [
    "Em breve",
    "Entrevista com mateurinaldini, gerente da Spot Games",
    "#grade",
  ],
  [
    "Em breve",
    "Entrevista com CoyoteDark, gerente da equipe de staff",
    "#grade",
  ],
  ["Episódio 01", "A equipe da Spot TV se apresenta", "#grade"],
  ["Participe", "Mande sua pergunta para as entrevistas", "#perguntas"],
  ["Servidor", "spotgames.net", "https://www.spotgames.net/"],
];
(function () {
  var tr = document.getElementById("tr");
  [0, 1].forEach(function (c) {
    NEWS.forEach(function (n) {
      var a = document.createElement("a"),
        e = document.createElement("em"),
        t = document.createElement("span");
      a.href = n[2];
      if (n[2].indexOf("http") === 0) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      e.textContent = n[0];
      t.textContent = n[1];
      a.appendChild(e);
      a.appendChild(t);
      if (c) {
        a.setAttribute("aria-hidden", "true");
        a.tabIndex = -1;
      }
      tr.appendChild(a);
    });
  });
})();