const http = require("http");
const { URL } = require("url");

const PROFILES = {
  A: {
    name: "O Arquiteto de Sistemas (Back-End Developer)",
    landing: "LandingArquitetura.jsx",
    pdf: "Arquiteto.pdf",
  },
  B: {
    name: "O Artesão da Experiência (Front-End Developer)",
    landing: "LandingFrontend.jsx",
    pdf: "Frontend.pdf",
  },
  C: {
    name: "O Guardião Cibernético (Cybersecurity Analyst)",
    landing: "LandingSecurity.jsx",
    pdf: "Cybersecurity.pdf",
  },
  D: {
    name: "O Cientista de Dados (Data Scientist)",
    landing: "LandingDataScience.jsx",
    pdf: "DataScience.pdf",
  },
  E: {
    name: "O Estrategista de Produto (Product Manager)",
    landing: "LandingProduct.jsx",
    pdf: "Product.pdf",
  },
  F: {
    name: "O Inovador em Nuvem (Cloud/DevOps Engineer)",
    landing: "LandingCloudDevOps.jsx",
    pdf: "CloudDevOps.pdf",
  },
};

// ----------------------------
// Função principal de análise
// ----------------------------
function analisarRespostas(respostas) {
  const freq = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };

  // Conta as ocorrências
  respostas.forEach((r) => {
    if (freq[r]) freq[r]++;
  });

  // Perfil principal
  const letras = Object.keys(freq);
  const maior = Math.max(...Object.values(freq));
  const principais = letras.filter((l) => freq[l] === maior);

  let perfilPrincipal = principais[0];
  let perfisSecundarios = principais.slice(1);

  // -----------------------
  // Regras de desempate:
  // -----------------------

  // Empate duplo → perfis híbridos
  let hibrido = null;
  if (principais.length === 2) {
    hibrido = `Perfil híbrido: ${PROFILES[principais[0]].name} + ${
      PROFILES[principais[1]].name
    }`;
  }

  // Empate triplo → usar perguntas-chave
  if (principais.length >= 3) {
    const p2 = respostas[1];
    const p5 = respostas[4];
    const p10 = respostas[9];

    const decisivas = [p2, p5, p10];
    const contDecisivas = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };

    decisivas.forEach((r) => contDecisivas[r]++);

    const maiorDec = Math.max(...Object.values(contDecisivas));
    const melhorDec = letras.find((l) => contDecisivas[l] === maiorDec);

    perfilPrincipal = melhorDec;
    perfisSecundarios = principais.filter((p) => p !== melhorDec);
  }

  return {
    frequencias: freq,
    perfilPrincipal: PROFILES[perfilPrincipal].name,
    secundários: perfisSecundarios.map((p) => PROFILES[p].name),
    hibrido: hibrido || null,
    redirecionarLanding: PROFILES[perfilPrincipal].landing,
    redirecionarPDF: PROFILES[perfilPrincipal].pdf,
  };
}

// -------------------------------------
// Servidor HTTP básico (sem Express!)
// -------------------------------------
const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);

  // Apenas a rota /avaliar com POST
  if (urlObj.pathname === "/avaliar" && req.method === "POST") {
    let body = "";

    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const dados = JSON.parse(body);

        if (!dados.respostas || !Array.isArray(dados.respostas)) {
          res.writeHead(400, { "Content-Type": "application/json" });
          return res.end(
            JSON.stringify({ erro: "Envie { respostas: [A,B,C...] }" })
          );
        }

        const resultado = analisarRespostas(dados.respostas);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(resultado, null, 2));
      } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ erro: "JSON inválido" }));
      }
    });

    return;
  }

  // Rota default
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ erro: "Rota não encontrada" }));
});

server.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
