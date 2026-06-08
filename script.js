// ================= GRAPHEDU MAIN JAVASCRIPT =================

document.addEventListener("DOMContentLoaded", () => {
  initRouter();
  initMatrixSynchronizer();
  initProblems();
  initProposedProblems();
  initQuiz();
  initCrossword();
  initAppShowcase();
  initSimulator();
  initCarousel();
  initThemeToggle();
  initCookieBanner();
});

// ================= 1. SPA ROUTER =================
function initRouter() {
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".page-section");
  const sidebar = document.getElementById("sidebar-nav");
  const mobileToggle = document.getElementById("mobile-menu-toggle");

  function navigateTo(targetId) {
    sections.forEach(section => {
      section.classList.remove("active");
      if (section.id === targetId) {
        section.classList.add("active");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("data-target") === targetId) {
        link.classList.add("active");
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    // Custom triggers when entering sections
    if (targetId === "simulator") {
      // Resize canvas to fit container
      setTimeout(resizeSimulatorCanvas, 100);
    }
  }

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = link.getAttribute("data-target");
      navigateTo(target);
      sidebar.classList.remove("mobile-open");
    });
  });

  if (mobileToggle) {
    mobileToggle.addEventListener("click", () => {
      sidebar.classList.toggle("mobile-open");
    });
  }

  // Handle theory subtabs
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const tabGroup = btn.parentElement;
      const panelsContainer = tabGroup.nextElementSibling;
      
      // If it's the application tabs
      if (btn.getAttribute("data-app")) {
        const appTarget = btn.getAttribute("data-app");
        tabGroup.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderAppPanel(appTarget);
        return;
      }

      const targetTab = btn.getAttribute("data-tab");
      
      tabGroup.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      tabPanels.forEach(panel => {
        if (panel.id === targetTab) {
          panel.classList.add("active");
        } else if (panel.parentElement.classList.contains("tabs-container") && panel.id.startsWith("theory-")) {
          panel.classList.remove("active");
        }
      });
    });
  });
}

// ================= 2. LIGHTWEIGHT C++ SYNTAX HIGHLIGHTER =================
function highlightCPP(code) {
  // Escape HTML
  let escaped = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Keywords
  const keywords = /\b(int|float|double|char|void|bool|struct|class|if|else|for|while|do|return|using|namespace|std|cout|cin|vector|queue|stack|const|NULL|nullptr|true|false|include)\b/g;
  escaped = escaped.replace(keywords, '<span class="code-keyword">$1</span>');

  // Types / Libraries
  const types = /\b(vector|queue|stack|pair|set|map|list)\b/g;
  escaped = escaped.replace(types, '<span class="code-type">$1</span>');

  // Functions
  const functions = /\b(push|pop|front|top|size|empty|insert|erase|clear|begin|end|bfs|dfs|main|dijkstra)\b/g;
  escaped = escaped.replace(functions, '<span class="code-func">$1</span>');

  // Strings
  escaped = escaped.replace(/(&quot;.*&quot;)/g, '<span class="code-string">$1</span>');
  escaped = escaped.replace(/('.*')/g, '<span class="code-string">$1</span>');

  // Numbers
  escaped = escaped.replace(/\b(\d+)\b/g, '<span class="code-number">$1</span>');

  // Comments (Single line)
  escaped = escaped.replace(/(\/\/.*)/g, '<span class="code-comment">$1</span>');

  return escaped;
}

// ================= 3. MATRIX/LIST SYNCHRONIZER =================
function initMatrixSynchronizer() {
  const matrix = [
    [0, 1, 1, 0],
    [1, 0, 1, 1],
    [1, 1, 0, 0],
    [0, 1, 0, 0]
  ];

  const tableBody = document.querySelector("#repr-matrix tbody");
  const listContainer = document.getElementById("repr-lists");
  const visualBox = document.getElementById("repr-visual-box");

  function renderMatrix() {
    tableBody.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const row = document.createElement("tr");
      const labelTd = document.createElement("td");
      labelTd.innerHTML = `<strong>${i + 1}</strong>`;
      labelTd.style.color = "var(--accent-cyan)";
      row.appendChild(labelTd);

      for (let j = 0; j < 4; j++) {
        const td = document.createElement("td");
        if (matrix[i][j] === 1) {
          td.classList.add("active-val");
        }
        
        const btn = document.createElement("button");
        btn.className = "matrix-cell-btn";
        btn.textContent = matrix[i][j];
        
        btn.addEventListener("click", () => {
          // Toggle both symmetric cells for undirected graph
          const newVal = matrix[i][j] === 1 ? 0 : 1;
          matrix[i][j] = newVal;
          matrix[j][i] = newVal;
          
          updateAll();
        });

        td.appendChild(btn);
        row.appendChild(td);
      }
      tableBody.appendChild(row);
    }
  }

  function renderList() {
    listContainer.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const rowDiv = document.createElement("div");
      rowDiv.className = "adj-list-row";
      
      let neighbors = [];
      for (let j = 0; j < 4; j++) {
        if (matrix[i][j] === 1) {
          neighbors.push(j + 1);
        }
      }

      let neighborsStr = neighbors.length > 0 ? neighbors.join(", ") : "Ø";
      rowDiv.innerHTML = `<span class="list-node">Nodul ${i + 1}</span> <span class="adj-list-arrow">→</span> [ ${neighborsStr} ]`;
      listContainer.appendChild(rowDiv);
    }
  }

  function drawVisualGraph() {
    visualBox.innerHTML = "";
    
    // Node Positions (x, y percentages)
    const positions = [
      { x: 30, y: 30 },
      { x: 70, y: 30 },
      { x: 30, y: 70 },
      { x: 70, y: 70 }
    ];

    // Create SVG container
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.position = "absolute";
    svg.style.top = "0";
    svg.style.left = "0";

    // Draw Edges
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        if (matrix[i][j] === 1) {
          const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", `${positions[i].x}%`);
          line.setAttribute("y1", `${positions[i].y}%`);
          line.setAttribute("x2", `${positions[j].x}%`);
          line.setAttribute("y2", `${positions[j].y}%`);
          line.setAttribute("stroke", "var(--accent-purple)");
          line.setAttribute("stroke-width", "2");
          svg.appendChild(line);
        }
      }
    }

    // Draw Nodes
    for (let i = 0; i < 4; i++) {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", `${positions[i].x}%`);
      circle.setAttribute("cy", `${positions[i].y}%`);
      circle.setAttribute("r", "16");
      circle.setAttribute("fill", "var(--bg-secondary)");
      circle.setAttribute("stroke", "var(--accent-cyan)");
      circle.setAttribute("stroke-width", "2");
      circle.setAttribute("filter", "drop-shadow(0 0 4px rgba(0, 242, 254, 0.3))");

      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", `${positions[i].x}%`);
      text.setAttribute("y", `${positions[i].y + 1}%`);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      text.setAttribute("fill", "#fff");
      text.setAttribute("font-size", "12px");
      text.setAttribute("font-weight", "bold");
      text.setAttribute("font-family", "Outfit");
      text.textContent = i + 1;

      g.appendChild(circle);
      g.appendChild(text);
      svg.appendChild(g);
    }

    visualBox.appendChild(svg);
  }

  function updateAll() {
    renderMatrix();
    renderList();
    drawVisualGraph();
  }

  updateAll();
}

// ================= 4. SOLVED PROBLEMS MODULE =================
const solvedProblemsData = [
  {
    category: "neorientat",
    title: "Determinarea Componentelor Conexe (BFS / DFS)",
    statement: "Fiind dat un graf neorientat cu $n$ noduri și $m$ muchii, se cere să se determine numărul componentelor sale conexe și nodurile aparținând fiecărei componente.",
    idea: "Vom efectua o parcurgere în lățime (BFS) sau în adâncime (DFS) pornind din primul nod nevizitat. Fiecare parcurgere completă vizitează toate nodurile dintr-o componentă conexă. Incrementăm numărul de componente și reluăm parcurgerea din următorul nod nevizitat, până când toate nodurile au fost verificate.",
    algorithm: "1. Inițializăm vectorul de vizitare viz[] cu false.\n2. Parcurgem nodurile i de la 1 la n.\n3. Dacă viz[i] este false, am descoperit o nouă componentă conexă. Lansăm BFS(i) sau DFS(i) pentru a marca toate nodurile conectate.\n4. Salvăm nodurile vizitate în această etapă drept componenta curentă.",
    code: `#include <iostream>
#include <vector>
#include <queue>

using namespace std;

int n, m, nr_componente;
vector<vector<int>> adj;
vector<bool> viz;
vector<vector<int>> componente;

void BFS(int start, vector<int>& comp) {
    queue<int> Q;
    Q.push(start);
    viz[start] = true;
    
    while (!Q.empty()) {
        int nod = Q.front();
        Q.pop();
        comp.push_back(nod);
        
        for (int vecin : adj[nod]) {
            if (!viz[vecin]) {
                viz[vecin] = true;
                Q.push(vecin);
            }
        }
    }
}

int main() {
    cin >> n >> m;
    adj.resize(n + 1);
    viz.resize(n + 1, false);
    
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    
    for (int i = 1; i <= n; ++i) {
        if (!viz[i]) {
            nr_componente++;
            vector<int> comp;
            BFS(i, comp);
            componente.push_back(comp);
        }
    }
    
    cout << "Numar componente conexe: " << nr_componente << "\\n";
    for (int i = 0; i < componente.size(); ++i) {
        cout << "Componenta " << i + 1 << ": ";
        for (int nod : componente[i]) cout << nod << " ";
        cout << "\\n";
    }
    return 0;
}`,
    explanation: "Fie graful cu 5 noduri și muchiile (1,2), (1,3), (4,5). Algoritmul pornește din 1, vizitează {1, 2, 3} prin BFS și le marchează. Apoi, găsește nodul 4 nevizitat, lansează BFS din 4 și vizitează {4, 5}. Rezultat: 2 componente conexe."
  },
  {
    category: "neorientat",
    title: "Ciclu Eulerian",
    statement: "Se dă un graf neorientat conex. Să se determine dacă graful admite un ciclu eulerian (un ciclu care parcurge fiecare muchie exact o singură dată) și să se afișeze traseul.",
    idea: "Un graf admite ciclu eulerian dacă și numai dacă este conex și toate nodurile sale au grad par. Pentru a reconstitui ciclul, folosim un algoritm de tip DFS modificat (Hierholzer), parcurgând muchiile și eliminându-le din listă pe măsură ce le vizităm, stocând nodurile pe o stivă.",
    algorithm: "1. Verificăm conexitatea (nodurile de grad > 0 în aceeași componentă) și paritatea gradelor.\n2. Pornim din nodul 1 un DFS modificat: dacă nodul curent are vecini, alegem primul vecin, ștergem muchia și facem apel recursiv.\n3. Când nodul curent nu mai are vecini neexplorați, îl adăugăm într-o stivă.\n4. Afișăm elementele stivei în ordine inversă.",
    code: `#include <iostream>
#include <vector>
#include <set>
#include <stack>

using namespace std;

int n, m;
vector<set<int>> adj;
vector<int> drum_eulerian;

void gaseste_ciclu(int nod) {
    stack<int> stiva;
    stiva.push(nod);
    
    while (!stiva.empty()) {
        int u = stiva.top();
        if (!adj[u].empty()) {
            int v = *adj[u].begin();
            adj[u].erase(v);
            adj[v].erase(u);
            stiva.push(v);
        } else {
            drum_eulerian.push_back(u);
            stiva.pop();
        }
    }
}

int main() {
    cin >> n >> m;
    adj.resize(n + 1);
    vector<int> grad(n + 1, 0);
    
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].insert(v);
        adj[v].insert(u);
        grad[u]++; grad[v]++;
    }
    
    for (int i = 1; i <= n; ++i) {
        if (grad[i] % 2 != 0) {
            cout << "Nu contine ciclu eulerian (grade impare).\\n";
            return 0;
        }
    }
    
    gaseste_ciclu(1);
    
    for (int nod : drum_eulerian) cout << nod << " ";
    cout << "\\n";
    return 0;
}`,
    explanation: "Dacă avem un graf complet format dintr-un triunghi unit cu un alt triunghi (noduri 1, 2, 3 unite și noduri 3, 4, 5 unite, nodul 3 fiind comun de grad 4), toate gradele sunt pare. Algoritmul Hierholzer generează corect ciclul, de exemplu: 1-2-3-4-5-3-1."
  },
  {
    category: "neorientat",
    title: "Arbore Parțial de Cost Minim (Algoritmul Kruskal)",
    statement: "Fiind dat un graf neorientat conex cu costuri asociate muchiilor, să se determine un subgraf care este arbore, conține toate nodurile și are suma costurilor muchiilor minimă.",
    idea: "Algoritmul Kruskal folosește abordarea Greedy. Sortăm crescător toate muchiile grafului după cost. Începem cu un graf format doar din noduri (fără muchii) și adăugăm succesiv muchiile sortate, cu condiția ca acestea să nu formeze cicluri cu muchiile deja selectate. Pentru detecția ciclurilor eficientă folosim structuri de date Disjoint Set (Păduri de Mulțimi Disjuncte).",
    algorithm: "1. Sortăm muchiile crescător după cost.\n2. Inițializăm mulțimile disjuncte (fiecare nod e în propriul set).\n3. Pentru fiecare muchie (u, v) de cost c:\n   - Dacă u și v sunt în seturi diferite, unim seturile lor și reținem muchia în APM.\n4. Când am selectat n-1 muchii, ne oprim.",
    code: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

struct Muchie {
    int u, v, cost;
    bool operator<(const Muchie& alta) const {
        return cost < alta.cost;
    }
};

int n, m, cost_total;
vector<Muchie> muchii;
vector<int> tata;

int gaseste_reprezentant(int nod) {
    if (tata[nod] == nod) return nod;
    return tata[nod] = gaseste_reprezentant(tata[nod]); // compresie calea
}

void reuneste(int u, int v) {
    int rad_u = gaseste_reprezentant(u);
    int rad_v = gaseste_reprezentant(v);
    if (rad_u != rad_v) {
        tata[rad_u] = rad_v;
    }
}

int main() {
    cin >> n >> m;
    tata.resize(n + 1);
    for (int i = 1; i <= n; ++i) tata[i] = i;
    
    for (int i = 0; i < m; ++i) {
        int u, v, c;
        cin >> u >> v >> c;
        muchii.push_back({u, v, c});
    }
    
    sort(muchii.begin(), muchii.end());
    
    vector<Muchie> apm;
    for (auto& e : muchii) {
        if (gaseste_reprezentant(e.u) != gaseste_reprezentant(e.v)) {
            reuneste(e.u, e.v);
            cost_total += e.cost;
            apm.push_back(e);
            if (apm.size() == n - 1) break;
        }
    }
    
    cout << "Cost total APM: " << cost_total << "\\n";
    for (auto& e : apm) {
        cout << e.u << " - " << e.v << " cost: " << e.cost << "\\n";
    }
    return 0;
}`,
    explanation: "Pe un graf cu nodurile {1,2,3} și muchiile (1,2) cost 1, (2,3) cost 2, (1,3) cost 4, Kruskal sortează muchiile. Alege muchia (1,2) de cost 1, apoi (2,3) de cost 2. Muchia (1,3) de cost 4 este sărită deoarece 1 și 3 sunt deja în aceeași mulțime (ar genera ciclul 1-2-3-1). Cost total: 3."
  },
  {
    category: "orientat",
    title: "Sortare Topologică",
    statement: "Se dă un graf orientat aciclic (DAG) cu $n$ noduri și $m$ arce. Să se ordoneze nodurile sale sub formă de listă astfel încât, pentru orice arc $(u, v)$, nodul $u$ să apară înaintea nodului $v$.",
    idea: "Putem folosi o parcurgere DFS modificată. Când apelul recursiv DFS termină de explorat toți vecinii unui nod $u$ (nodul devine negru), înseamnă că toate nodurile accesibile din el au fost deja procesate. Adăugăm nodul $u$ în fața unei liste (sau la finalul unui vector pe care îl inversăm ulterior).",
    algorithm: "1. Lansăm parcurgerea DFS din fiecare nod nevizitat.\n2. În cadrul DFS(u), vizităm recursiv toți vecinii nevizitați v ai lui u.\n3. După ce s-au explorat toți vecinii, inserăm u într-o stivă (sau vector).\n4. La final, extragem elementele stivei care vor fi în ordine topologică.",
    code: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int n, m;
vector<vector<int>> adj;
vector<int> viz;
vector<int> ordine;

void DFS(int nod) {
    viz[nod] = 1; // In curs de vizitare (gri)
    for (int vecin : adj[nod]) {
        if (viz[vecin] == 0) {
            DFS(vecin);
        } else if (viz[vecin] == 1) {
            cout << "Eroare: Graful contine cicluri! Sortarea topologica imposibila.\\n";
            exit(0);
        }
    }
    viz[nod] = 2; // Vizitat complet (negru)
    ordine.push_back(nod);
}

int main() {
    cin >> n >> m;
    adj.resize(n + 1);
    viz.resize(n + 1, 0);
    
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
    }
    
    for (int i = 1; i <= n; ++i) {
        if (viz[i] == 0) {
            DFS(i);
        }
    }
    
    reverse(ordine.begin(), ordine.end());
    for (int nod : ordine) cout << nod << " ";
    cout << "\\n";
    return 0;
}`,
    explanation: "Dacă arcele reprezintă dependențe între cursuri (de exemplu cursul 1 trebuie făcut înainte de 2, iar 2 înainte de 3), ordinea topologică rezultată va fi exact ordinea corectă de parcurgere: 1 2 3."
  },
  {
    category: "orientat",
    title: "Drumuri Minime (Algoritmul Dijkstra)",
    statement: "Fiind dat un graf orientat cu costuri pozitive pe arce și un nod sursă $S$, se cer distanțele minime de la $S$ la toate celelalte noduri din graf.",
    idea: "Algoritmul lui Dijkstra se bazează pe relaxarea repetată a arcelor. Folosim un vector de distanțe dist[] inițializat cu infinit, cu dist[S] = 0. Menținem un set de priorități sau o coadă de priorități care returnează mereu nodul cu distanța minimă neprocesat încă, apoi relaxăm arcele sale de ieșire.",
    algorithm: "1. Setăm dist[S] = 0 și dist[i] = infinit pentru i != S.\n2. Adăugăm perechea (0, S) în coada de priorități min-heap.\n3. Extragem nodul u cu distanța minimă.\n4. Pentru fiecare vecin v al lui u cu costul arcului c:\n   - Dacă dist[u] + c < dist[v], actualizăm dist[v] = dist[u] + c și inserăm (dist[v], v) în heap.\n5. Repetăm pașii 3-4 până coada devine goală.",
    code: `#include <iostream>
#include <vector>
#include <queue>

using namespace std;

const int INF = 1e9;
int n, m, sursa;
vector<vector<pair<int, int>>> adj; // pair(vecin, cost)
vector<int> dist;

void dijkstra(int start) {
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> PQ;
    dist.assign(n + 1, INF);
    
    dist[start] = 0;
    PQ.push({0, start});
    
    while (!PQ.empty()) {
        int d = PQ.top().first;
        int u = PQ.top().second;
        PQ.pop();
        
        if (d > dist[u]) continue;
        
        for (auto& edge : adj[u]) {
            int v = edge.first;
            int cost = edge.second;
            
            if (dist[u] + cost < dist[v]) {
                dist[v] = dist[u] + cost;
                PQ.push({dist[v], v});
            }
        }
    }
}

int main() {
    cin >> n >> m >> sursa;
    adj.resize(n + 1);
    
    for (int i = 0; i < m; ++i) {
        int u, v, c;
        cin >> u >> v >> c;
        adj[u].push_back({v, c});
    }
    
    dijkstra(sursa);
    
    for (int i = 1; i <= n; ++i) {
        if (dist[i] == INF) cout << "Infinit ";
        else cout << dist[i] << " ";
    }
    cout << "\\n";
    return 0;
}`,
    explanation: "Dacă pornim din nodul 1 și avem arcele (1,2) cost 4, (1,3) cost 1, (3,2) cost 2, Dijkstra explorează mai întâi 3 (dist 1), relaxează arcul (3,2) scăzând distanța la nodul 2 de la 4 la 1+2 = 3. Distanțele finale de la 1 vor fi: dist[1]=0, dist[2]=3, dist[3]=1."
  },
  {
    category: "orientat",
    title: "Componente Tare Conexe (Algoritmul Kosaraju-Sharir)",
    statement: "Să se determine componentele tare conexe (CTC) ale unui graf orientat. O componentă este tare conexă dacă există drum între oricare două noduri ale ei.",
    idea: "Kosaraju folosește două parcurgeri DFS. Prima parcurgere rulează pe graful inițial și construiește o stivă ordonată după timpul de finalizare. Apoi, se transpune graful (se inversează sensul tuturor arcelor). A doua parcurgere rulează pe graful transpus, extrăgând nodurile din stivă: fiecare DFS finalizat în această fază definește o componentă tare conexă.",
    algorithm: "1. Rulăm DFS pe graful original G și adăugăm nodurile în stivă la finalizarea apelurilor recursiv.\n2. Construim graful transpus GT.\n3. Cât timp stiva nu este goală:\n   - Extragem u. Dacă u nu e vizitat în GT, rulăm DFS_Transpus(u) pe GT.\n   - Toate nodurile vizitate în acest apel formează o CTC.",
    code: `#include <iostream>
#include <vector>
#include <stack>

using namespace std;

int n, m;
vector<vector<int>> adj, adjT;
vector<bool> viz;
stack<int> S;
vector<int> ctc_curenta;

void DFS1(int nod) {
    viz[nod] = true;
    for (int vecin : adj[nod]) {
        if (!viz[vecin]) DFS1(vecin);
    }
    S.push(nod);
}

void DFS2(int nod) {
    viz[nod] = true;
    ctc_curenta.push_back(nod);
    for (int vecin : adjT[nod]) {
        if (!viz[vecin]) DFS2(vecin);
    }
}

int main() {
    cin >> n >> m;
    adj.resize(n + 1);
    adjT.resize(n + 1);
    
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adjT[v].push_back(u);
    }
    
    viz.assign(n + 1, false);
    for (int i = 1; i <= n; ++i) {
        if (!viz[i]) DFS1(i);
    }
    
    viz.assign(n + 1, false);
    int nr_ctc = 0;
    while (!S.empty()) {
        int u = S.top();
        S.pop();
        if (!viz[u]) {
            nr_ctc++;
            ctc_curenta.clear();
            DFS2(u);
            cout << "CTC " << nr_ctc << ": ";
            for (int nod : ctc_curenta) cout << nod << " ";
            cout << "\\n";
        }
    }
    return 0;
}`,
    explanation: "Pentru graful format din ciclul 1->2->3->1 și arcul 3->4, componentele tare conexe determinate vor fi {1, 2, 3} (care se pot vizita reciproc) și {4} separat, deoarece din 4 nu ne mai putem întoarce la 1, 2 sau 3."
  },
  {
    category: "arbori",
    title: "Diametrul unui Arbore",
    statement: "Se dă un arbore neorientat. Să se determine distanța maximă dintre oricare două noduri din arbore (numărul maxim de muchii ale unui drum elementar).",
    idea: "Putem găsi diametrul folosind două parcurgeri BFS. Lansăm un BFS din orice nod arbitrar (de exemplu 1) pentru a găsi cel mai îndepărtat nod de el, fie acesta $X$. Lansăm apoi un al doilea BFS pornind din nodul $X$. Distanța maximă determinată de la $X$ la orice alt nod din arbore va fi exact diametrul arborelui.",
    algorithm: "1. Rulăm BFS(1) și identificăm nodul X care se află la distanța maximă față de nodul 1.\n2. Rulăm BFS(X) pentru a calcula distanțele de la X la toate celelalte noduri.\n3. Valoarea maximă din noul vector de distanțe este diametrul arborelui.",
    code: `#include <iostream>
#include <vector>
#include <queue>

using namespace std;

int n;
vector<vector<int>> adj;

pair<int, int> BFS(int start) {
    vector<int> dist(n + 1, -1);
    queue<int> Q;
    
    Q.push(start);
    dist[start] = 0;
    
    int nod_max = start, dist_max = 0;
    
    while (!Q.empty()) {
        int u = Q.front();
        Q.pop();
        
        if (dist[u] > dist_max) {
            dist_max = dist[u];
            nod_max = u;
        }
        
        for (int vecin : adj[u]) {
            if (dist[vecin] == -1) {
                dist[vecin] = dist[u] + 1;
                Q.push(vecin);
            }
        }
    }
    return {nod_max, dist_max};
}

int main() {
    cin >> n;
    adj.resize(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    
    // Pas 1: Gasim cel mai indepartat nod de nodul 1 (fie acesta X)
    auto p1 = BFS(1);
    
    // Pas 2: Distanta de la X la cel mai indepartat nod reprezinta diametrul
    auto p2 = BFS(p1.first);
    
    cout << "Diametrul arborelui este: " << p2.second << "\\n";
    return 0;
}`,
    explanation: "În arborele linie 1-2-3-4-5, BFS din 1 va găsi ca cel mai depărtat nod pe 5. Al doilea BFS, pornit din 5, va parcurge drumul înapoi spre 1 și va raporta distanța de 4 muchii. Diametru = 4."
  },
  {
    category: "arbori",
    title: "Parcurgeri în Arbori Binari (Preordine, Inordine, Postordine)",
    statement: "Fiind dat un arbore binar (în care fiecare nod are cel mult doi fii, stâng și drept), se cere să se afișeze nodurile sale urmând cele trei tipuri de parcurgeri recursive standard.",
    idea: "Parcurgerile diferă prin momentul în care procesăm rădăcina relativ la subarborii stâng ($S$) și drept ($D$):\n- Preordine (RSD): Rădăcină, Stânga, Dreapta\n- Inordine (SRD): Stânga, Rădăcină, Dreapta\n- Postordine (SDR): Stânga, Dreapta, Rădăcină.",
    algorithm: "Se definește o structură de nod cu pointeri/indexi către stângul și dreptul. Implementăm cele 3 funcții recursive:\n- pre(nod): scrie nod, pre(stang), pre(drept)\n- in(nod): in(stang), scrie nod, in(drept)\n- post(nod): post(stang), post(drept), scrie nod.",
    code: `#include <iostream>
#include <vector>

using namespace std;

struct Nod {
    int val;
    int stang, drept;
};

int n;
vector<Nod> arbore;

void preordine(int rad) {
    if (rad == 0) return;
    cout << arbore[rad].val << " ";
    preordine(arbore[rad].stang);
    preordine(arbore[rad].drept);
}

void inordine(int rad) {
    if (rad == 0) return;
    inordine(arbore[rad].stang);
    cout << arbore[rad].val << " ";
    inordine(arbore[rad].drept);
}

void postordine(int rad) {
    if (rad == 0) return;
    postordine(arbore[rad].stang);
    postordine(arbore[rad].drept);
    cout << arbore[rad].val << " ";
}

int main() {
    cin >> n;
    arbore.resize(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> arbore[i].val >> arbore[i].stang >> arbore[i].drept;
    }
    
    cout << "Preordine (RSD): "; preordine(1); cout << "\\n";
    cout << "Inordine (SRD): "; inordine(1); cout << "\\n";
    cout << "Postordine (SDR): "; postordine(1); cout << "\\n";
    return 0;
}`,
    explanation: "Pentru arborele cu rădăcina 1, având fiul stâng 2 și fiul drept 3: Preordinea va fi 1 2 3, Inordinea va fi 2 1 3, iar Postordinea va fi 2 3 1."
  }
];

function initProblems() {
  const container = document.getElementById("problems-accordion");
  const filterButtons = document.querySelectorAll(".problems-filter-btn");

  function render(filter = "all") {
    container.innerHTML = "";
    
    solvedProblemsData.forEach((prob, index) => {
      if (filter !== "all" && prob.category !== filter) return;

      const card = document.createElement("div");
      card.className = "card problem-card";
      
      const tagClass = `tag-${prob.category}`;
      const highlightedText = highlightCPP(prob.code);

      card.innerHTML = `
        <div class="problem-header" data-index="${index}">
          <h3>
            <span class="problem-tag ${tagClass}">${prob.category}</span>
            ${prob.title}
          </h3>
          <svg class="problem-toggle-icon" viewBox="0 0 24 24">
            <path d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        <div class="problem-body">
          <div class="problem-section-box">
            <div class="problem-subtitle">Enunțul Problemei</div>
            <p>${prob.statement}</p>
          </div>
          
          <div class="problem-section-box">
            <div class="problem-subtitle">Ideea de Rezolvare</div>
            <p>${prob.idea}</p>
          </div>

          <div class="problem-section-box">
            <div class="problem-subtitle">Algoritmul în pași</div>
            <p style="white-space: pre-line; font-size: 0.9rem;">${prob.algorithm}</p>
          </div>

          <div class="problem-subtitle">Implementare C++</div>
          <div class="code-container">
            <button class="copy-btn">Copiază Codul</button>
            <pre><code>${highlightedText}</code></pre>
          </div>

          <div class="problem-section-box" style="margin-top: 1rem;">
            <div class="problem-subtitle">Explicarea Rezultatului</div>
            <p>${prob.explanation}</p>
          </div>
        </div>
      `;

      // Copy code action
      const copyBtn = card.querySelector(".copy-btn");
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(prob.code).then(() => {
          copyBtn.textContent = "Copiat!";
          setTimeout(() => {
            copyBtn.textContent = "Copiază Codul";
          }, 2000);
        });
      });

      // Expand collapse toggle
      const header = card.querySelector(".problem-header");
      header.addEventListener("click", () => {
        card.classList.toggle("expanded");
      });

      container.appendChild(card);
    });
  }

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      render(btn.getAttribute("data-filter"));
    });
  });

  render(); // Initial draw
}

// ================= 5. PROPOSED PROBLEMS MODULE =================
const proposedProblemsData = [
  { id: 1, text: "Să se demonstreze că într-un graf neorientat cu cel puțin două noduri există cel puțin două noduri care au același grad.", hint: "Folosește Principiul lui Dirichlet (Cutia Iepurilor). Care sunt gradele posibile ale nodurilor într-un graf cu n noduri?", solution: "Fie un graf cu n noduri. Gradele posibile ale nodurilor pot fi elemente din mulțimea {0, 1, 2, ..., n-1}. Totuși, un graf nu poate conține simultan un nod izolat (gradul 0) și un nod conectat la toate celelalte (gradul n-1). Prin urmare, gradele efective ale celor n noduri pot proveni fie din mulțimea {0, 1, ..., n-2}, fie din {1, 2, ..., n-1}. Ambele mulțimi au exact n-1 valori posibile. Distribuind cele n noduri (iepurii) în cele n-1 grade posibile (cutiile), conform principiului Dirichlet, cel puțin două noduri vor avea același grad." },
  { id: 2, text: "Care este numărul maxim de muchii pe care le poate avea un graf neorientat cu n noduri care nu este conex?", hint: "Pentru ca graful să aibă număr maxim de muchii fără a fi conex, acesta trebuie împărțit în două componente conexe, una având n-1 noduri și cealaltă având un singur nod izolat.", solution: "Pentru a maximiza muchiile unui graf neconex, formăm o componentă completă (graf complet K_{n-1}) de n-1 noduri, iar al n-lea nod îl lăsăm complet izolat. Numărul de muchii într-un graf complet cu n-1 noduri este dat de formula Combinații de n-1 luate câte 2: (n-1)*(n-2)/2. Acesta este numărul maxim de muchii. Orice muchie în plus ar conecta nodul izolat, făcând graful conex." },
  { id: 3, text: "Într-un graf orientat cu n noduri, fiecare nod are gradul exterior egal cu k. Care este numărul total de arce din graf?", hint: "Amintește-ți teorema referitoare la suma gradelor exterioare într-un graf orientat.", solution: "Conform teoremei fundamentale a grafurilor orientate, suma gradelor exterioare ale tuturor nodurilor este egală cu numărul total de arce (m). Deoarece fiecare dintre cele n noduri are gradul exterior egal cu k, suma gradelor exterioare este n * k. Prin urmare, numărul total de arce este m = n * k." },
  { id: 4, text: "Se consideră un arbore cu 15 noduri. Câte muchii are acest arbore?", hint: "Aceasta este o proprietate fundamentală a arborilor legată de numărul de noduri și muchii.", solution: "O proprietate fundamentală a oricărui arbore cu n noduri este că numărul de muchii este întotdeauna egal cu n - 1. Pentru n = 15 noduri, arborele va avea exact 15 - 1 = 14 muchii." },
  { id: 5, text: "Cum se poate determina dacă un graf neorientat este bipartit folosind parcurgerea BFS?", hint: "Un graf este bipartit dacă nodurile sale pot fi colorate în două culori astfel încât nicio muchie să nu unească noduri de aceeași culoare. Încearcă să colorezi nodurile la parcurgerea pe niveluri.", solution: "Putem rula o parcurgere BFS pornind dintr-un nod pe care îl colorăm cu culoarea 1. Pentru orice nod extras din coadă de culoare C, colorăm toți vecinii săi nevizitați cu culoarea opusă (3 - C) și îi adăugăm în coadă. Dacă întâlnim un vecin deja vizitat care are aceeași culoare cu nodul curent, atunci graful conține un ciclu de lungime impară și NU este bipartit. Dacă parcurgerea se termină fără astfel de conflicte, graful este bipartit." },
  { id: 6, text: "Se dă un graf neorientat conex. Ștergem o muchie care aparține unui ciclu. Își pierde graful proprietatea de conexitate?", hint: "Ce reprezintă din punct de vedere intuitiv un ciclu? Există căi alternative de deplasare?", solution: "Nu, graful își păstrează conexitatea. Prin definiție, o muchie (u, v) aparține unui ciclu dacă există și un alt drum între u și v care nu folosește muchia (u, v). Ștergerea muchiei (u, v) înseamnă că orice traseu care o folosea poate fi deviat pe drumul alternativ oferit de restul ciclului, deci conexitatea nu este afectată." },
  { id: 7, text: "Câte noduri de gradul 1 (frunze) are un arbore binar strict cu n noduri (în care fiecare nod are fie 0, fie 2 fii)?", hint: "Scrie relația dintre numărul de noduri interne (care au 2 fii) și numărul de frunze.", solution: "Fie L numărul de frunze (noduri cu 0 fii) și I numărul de noduri interne (cu 2 fii). Numărul total de noduri este n = L + I. Suma gradelor în arbore este suma fiilor plus legăturile de la părinți: numărul de arce orientate este n-1, deci numărul de legături este 2*I (fiecare nod intern are 2 legături în jos). Astfel, numărul de noduri primite este n-1, adică L + I - 1 = 2*I. Obținem L = I + 1. Înlocuind I = L - 1 în ecuația totală: n = L + (L - 1) => n = 2*L - 1. Rezultă că numărul de frunze este L = (n + 1) / 2." },
  { id: 8, text: "Se dă matricea de adiacență a unui graf neorientat. Cum determinăm gradul unui nod i?", hint: "Gradul reprezintă numărul de vecini ai nodului i. Unde se află aceștia în matrice?", solution: "Gradul nodului i reprezintă numărul de valori de 1 de pe linia i (sau de pe coloana i, matricea fiind simetrică) a matricei de adiacență. Formula este d(i) = suma pentru j de la 1 la n din A[i][j]." },
  { id: 9, text: "Ce este un graf regulat?", hint: "Este un graf neorientat cu o proprietate de uniformitate legată de gradele nodurilor.", solution: "Un graf neorientat se numește regulat (sau k-regulat) dacă toate nodurile sale au același grad k. De exemplu, un graf complet K_n este (n-1)-regulat, iar un ciclu simplu este 2-regulat." },
  { id: 10, text: "Dacă un graf orientat nu conține circuite (cicluri orientate), este obligatoriu să aibă cel puțin un nod cu gradul interior 0?", hint: "Gândește-te ce s-ar întâmpla dacă toate nodurile ar avea gradul interior mai mare sau egal cu 1 și am încerca să mergem înapoi pe arce.", solution: "Da, este obligatoriu. Dacă presupunem prin absurd că fiecare nod are gradul interior cel puțin 1, atunci pornind dintr-un nod arbitrar putem merge continuu înapoi pe arce. Deoarece numărul de noduri n este finit, conform principiului cutiei, vom vizita din nou un nod deja vizitat, ceea ce arată că există un circuit (ciclu orientat). Cum graful este aciclic, presupunerea este falsă, deci există cel puțin un nod cu gradul interior 0 (și analog, cel puțin un nod cu gradul exterior 0)." }
];

function initProposedProblems() {
  const container = document.getElementById("proposed-problems-list");
  
  proposedProblemsData.forEach(ex => {
    const card = document.createElement("div");
    card.className = "exercise-card";
    card.innerHTML = `
      <div class="exercise-title">
        <span>Exercițiul ${ex.id}</span>
        <span class="exercise-meta">Problemă propusă</span>
      </div>
      <p style="margin-bottom: 0.5rem; font-weight: 500; color: #fff;">${ex.text}</p>
      
      <div class="exercise-buttons">
        <button class="btn-sm btn-hint" id="hint-btn-${ex.id}">Indiciu</button>
        <button class="btn-sm btn-solve" id="solve-btn-${ex.id}">Vezi Rezolvarea</button>
      </div>

      <div class="exercise-drawer" id="hint-drawer-${ex.id}">
        <strong>Indiciu:</strong> ${ex.hint}
      </div>
      <div class="exercise-drawer" id="solve-drawer-${ex.id}">
        <strong>Soluție completă:</strong> ${ex.solution}
      </div>
    `;

    const hintBtn = card.querySelector(`#hint-btn-${ex.id}`);
    const solveBtn = card.querySelector(`#solve-btn-${ex.id}`);
    const hintDrawer = card.querySelector(`#hint-drawer-${ex.id}`);
    const solveDrawer = card.querySelector(`#solve-drawer-${ex.id}`);

    hintBtn.addEventListener("click", () => {
      hintDrawer.classList.toggle("visible");
      solveDrawer.classList.remove("visible");
    });

    solveBtn.addEventListener("click", () => {
      solveDrawer.classList.toggle("visible");
      hintDrawer.classList.remove("visible");
    });

    container.appendChild(card);
  });
}

// ================= 6. INTERACTIVE QUIZ =================
const quizQuestions = [
  {
    type: "choice",
    question: "1. Care este suma gradelor tuturor nodurilor într-un graf neorientat cu 12 muchii?",
    options: ["12", "6", "24", "48"],
    answer: "24",
    explanation: "Conform teoremei sumei gradelor, suma gradelor tuturor nodurilor este dublul numărului de muchii: 2 * 12 = 24."
  },
  {
    type: "choice",
    question: "2. Câte muchii are un graf complet cu 6 noduri (K6)?",
    options: ["6", "15", "30", "12"],
    answer: "15",
    explanation: "Numărul de muchii al unui graf complet cu n noduri este dat de formula n*(n-1)/2. Pentru n=6, avem 6 * 5 / 2 = 15."
  },
  {
    type: "boolean",
    question: "3. Într-un graf orientat, suma gradelor interioare ale tuturor nodurilor este întotdeauna egală cu suma gradelor exterioare.",
    options: ["Adevărat", "Fals"],
    answer: "Adevărat",
    explanation: "Fiecare arc are o origine și o destinație, contribuind cu +1 la gradul exterior al originii și +1 la gradul interior al destinației. Suma lor este egală cu numărul total de arce."
  },
  {
    type: "choice",
    question: "4. Un graf neorientat cu n noduri și n-1 muchii este întotdeauna un arbore?",
    options: [
      "Da, prin definiție.",
      "Doar dacă este conex.",
      "Doar dacă are cicluri.",
      "Nu, niciodată."
    ],
    answer: "Doar dacă este conex.",
    explanation: "Un graf cu n-1 muchii poate fi neconex (cu unele componente continând cicluri și altele izolate). Pentru a fi arbore, este necesar să fie conex (sau aciclic)."
  },
  {
    type: "text",
    question: "5. Introduceți numărul de muchii pe care le are un arbore cu 20 de noduri.",
    answer: "19",
    explanation: "Orice arbore cu n noduri are exact n-1 muchii. Pentru n = 20, avem 19 muchii."
  },
  {
    type: "choice",
    question: "6. Care este gradul unui nod izolat?",
    options: ["0", "1", "-1", "Infinit"],
    answer: "0",
    explanation: "Un nod se numește izolat dacă nu este incident cu nicio muchie, adică gradul său este 0."
  },
  {
    type: "boolean",
    question: "7. Ștergerea unei muchii dintr-un graf conex îl transformă întotdeauna într-un graf neconex.",
    options: ["Adevărat", "Fals"],
    answer: "Fals",
    explanation: "Dacă muchia ștearsă face parte dintr-un ciclu, graful rămâne conex, deoarece există alte drumuri între extremitățile acelei muchii."
  },
  {
    type: "choice",
    question: "8. Ce structură de date este utilizată în mod ideal pentru implementarea parcurgerii în lățime (BFS)?",
    options: ["Stivă (Stack)", "Coadă (Queue)", "Listă simplu înlănțuită", "Arbore binar"],
    answer: "Coadă (Queue)",
    explanation: "BFS parcurge nodurile pe niveluri de distanță. O structură FIFO (First-In, First-Out) precum Coada asigură că vizităm nodurile în ordinea descoperirii lor."
  },
  {
    type: "choice",
    question: "9. Dacă un graf orientat are 5 noduri și 6 arce, iar suma gradelor exterioare este 6, care este suma gradelor interioare?",
    options: ["5", "6", "12", "0"],
    answer: "6",
    explanation: "Suma gradelor interioare este egală cu numărul de arce și cu suma gradelor exterioare, adică 6."
  },
  {
    type: "text",
    question: "10. Cum se numește un nod care are gradul egal cu 1 într-un arbore cu rădăcină (fără a fi rădăcina)? (scrieți la singular, cu litere mici)",
    answer: "frunza",
    explanation: "Nodurile cu gradul 1 în structura neorientată a arborelui (sau grad exterior 0 când este orientat dinspre rădăcină) se numesc frunze."
  },
  {
    type: "choice",
    question: "11. Ce algoritm de tip Greedy determină arborele parțial de cost minim selectând muchiile sortate fără a crea cicluri?",
    options: ["Dijkstra", "BFS", "Kruskal", "Roy-Floyd"],
    answer: "Kruskal",
    explanation: "Algoritmul Kruskal sortează muchiile crescător și le adaugă pe rând dacă nu formează un ciclu."
  },
  {
    type: "boolean",
    question: "12. Într-un graf orientat tare conex există cel puțin un drum între oricare două noduri în ambele sensuri.",
    options: ["Adevărat", "Fals"],
    answer: "Adevărat",
    explanation: "Aceasta este definiția tare conexității: pentru orice u și v există drum de la u la v și de la v la u."
  },
  {
    type: "choice",
    question: "13. Care este complexitatea ca spațiu a reprezentării unui graf cu n noduri folosind matricea de adiacență?",
    options: ["O(n)", "O(n + m)", "O(n^2)", "O(log n)"],
    answer: "O(n^2)",
    explanation: "Matricea de adiacență alocă un tablou bidimensional n x n, ocupând mereu spațiu proporțional cu n pătrat."
  },
  {
    type: "choice",
    question: "14. Câte drumuri elementare unice există între oricare două noduri distincte ale unui arbore?",
    options: ["0", "1", "2", "O infinitate"],
    answer: "1",
    explanation: "Una dintre definițiile echivalente ale arborelui afirmă că între orice pereche de noduri există un unic drum elementar."
  },
  {
    type: "text",
    question: "15. Ce algoritm determină drumurile de cost minim pornind dintr-un singur nod sursă într-un graf cu costuri pozitive?",
    answer: "dijkstra",
    explanation: "Algoritmul Dijkstra rezolvă problema drumurilor minime dintr-o singură sursă în grafuri cu ponderi non-negative."
  }
];

function initQuiz() {
  let currentQuestionIdx = 0;
  let score = 0;
  let userSelectedAnswer = null;

  const startScreen = document.getElementById("quiz-start-screen");
  const activeScreen = document.getElementById("quiz-active-screen");
  const scoreScreen = document.getElementById("quiz-score-screen");

  const startBtn = document.getElementById("btn-start-quiz");
  const restartBtn = document.getElementById("btn-restart-quiz");
  const nextBtn = document.getElementById("btn-next-question");

  const progressBar = document.getElementById("quiz-progress-bar-fill");
  const questionNumTxt = document.getElementById("quiz-question-number");
  const scoreTracker = document.getElementById("quiz-score-tracker");
  const questionTxt = document.getElementById("quiz-question-txt");

  const optionsContainer = document.getElementById("quiz-options-container");
  const inputContainer = document.getElementById("quiz-input-container");
  const textInput = document.getElementById("quiz-text-answer");
  const feedbackBox = document.getElementById("quiz-feedback");
  const feedbackTitle = document.getElementById("quiz-feedback-title");
  const feedbackDesc = document.getElementById("quiz-feedback-desc");

  const scoreDisplayNum = document.getElementById("score-display-num");
  const scoreRingFill = document.getElementById("score-ring-fill");
  const scoreMessageTitle = document.getElementById("score-message-title");
  const scoreMessageBody = document.getElementById("score-message-body");

  startBtn.addEventListener("click", startQuiz);
  restartBtn.addEventListener("click", startQuiz);
  nextBtn.addEventListener("click", handleNextClick);

  function startQuiz() {
    currentQuestionIdx = 0;
    score = 0;
    userSelectedAnswer = null;
    
    startScreen.style.display = "none";
    scoreScreen.style.display = "none";
    activeScreen.style.display = "block";
    
    showQuestion();
  }

  function showQuestion() {
    userSelectedAnswer = null;
    feedbackBox.style.display = "none";
    nextBtn.textContent = "Verifică Răspunsul";
    
    const q = quizQuestions[currentQuestionIdx];
    
    // Progress
    const progressPercent = (currentQuestionIdx / quizQuestions.length) * 100;
    progressBar.style.width = `${progressPercent}%`;
    questionNumTxt.textContent = `Întrebarea ${currentQuestionIdx + 1} din ${quizQuestions.length}`;
    scoreTracker.textContent = `Scor: ${score}p`;
    
    questionTxt.textContent = q.question;

    // Clear inputs
    optionsContainer.innerHTML = "";
    textInput.value = "";

    if (q.type === "choice" || q.type === "boolean") {
      optionsContainer.style.display = "flex";
      inputContainer.style.display = "none";
      
      q.options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "quiz-option-btn";
        btn.textContent = opt;
        btn.addEventListener("click", () => {
          if (userSelectedAnswer !== null) return; // Answer already locked/verified
          
          optionsContainer.querySelectorAll(".quiz-option-btn").forEach(b => b.classList.remove("selected"));
          btn.classList.add("selected");
          userSelectedAnswer = opt;
        });
        optionsContainer.appendChild(btn);
      });
    } else if (q.type === "text") {
      optionsContainer.style.display = "none";
      inputContainer.style.display = "block";
      textInput.disabled = false;
      
      // Allow enter key to check
      textInput.onkeydown = (e) => {
        if (e.key === "Enter") {
          handleNextClick();
        }
      };
    }
  }

  function handleNextClick() {
    const q = quizQuestions[currentQuestionIdx];

    if (nextBtn.textContent === "Următoarea Întrebare") {
      currentQuestionIdx++;
      if (currentQuestionIdx < quizQuestions.length) {
        showQuestion();
      } else {
        showScoreboard();
      }
      return;
    }

    // Checking phase
    let isCorrect = false;

    if (q.type === "choice" || q.type === "boolean") {
      if (!userSelectedAnswer) {
        alert("Te rugăm să alegi un răspuns!");
        return;
      }
      
      isCorrect = (userSelectedAnswer === q.answer);
      
      // Style options
      optionsContainer.querySelectorAll(".quiz-option-btn").forEach(btn => {
        if (btn.textContent === q.answer) {
          btn.classList.add("correct");
        } else if (btn.textContent === userSelectedAnswer) {
          btn.classList.add("incorrect");
        }
      });
    } else if (q.type === "text") {
      const val = textInput.value.trim().toLowerCase();
      if (!val) {
        alert("Te rugăm să introduci un răspuns!");
        return;
      }
      isCorrect = (val === q.answer.toLowerCase());
      textInput.disabled = true;
      if (isCorrect) {
        textInput.style.borderColor = "var(--success)";
      } else {
        textInput.style.borderColor = "var(--danger)";
      }
    }

    if (isCorrect) {
      score++;
      feedbackBox.className = "quiz-feedback-box feedback-success";
      feedbackTitle.textContent = "Corect! 🎉";
    } else {
      feedbackBox.className = "quiz-feedback-box feedback-danger";
      feedbackTitle.textContent = "Incorect! ❌";
    }
    
    feedbackDesc.textContent = q.explanation;
    feedbackBox.style.display = "block";
    scoreTracker.textContent = `Scor: ${score}p`;
    
    nextBtn.textContent = "Următoarea Întrebare";
  }

  function showScoreboard() {
    activeScreen.style.display = "none";
    scoreScreen.style.display = "block";
    
    scoreDisplayNum.textContent = score;

    // Animated Ring
    const percentage = score / quizQuestions.length;
    const offset = 440 - (440 * percentage);
    scoreRingFill.style.strokeDashoffset = offset;

    // Custom Messages
    if (score === quizQuestions.length) {
      scoreMessageTitle.textContent = "Geniu al grafurilor! 👑";
      scoreMessageBody.textContent = "Felicitări! Ai răspuns corect la toate cele 15 întrebări. Ești pregătit de olimpiadă!";
    } else if (score >= 10) {
      scoreMessageTitle.textContent = "Foarte bine! 🌟";
      scoreMessageBody.textContent = `Ai obținut scorul de ${score} puncte din 15. Stăpânești bine conceptele de bază.`;
    } else if (score >= 5) {
      scoreMessageTitle.textContent = "Bun, dar necesită atenție 📚";
      scoreMessageBody.textContent = `Ai răspuns corect la ${score} întrebări. Îți recomandăm să recitești secțiunea teoretică.`;
    } else {
      scoreMessageTitle.textContent = "Mai studiază! 🛑";
      scoreMessageBody.textContent = `Ai obținut doar ${score} puncte. Recitește definițiile și reîncearcă testul.`;
    }
  }
}

// ================= 7. CROSSWORD (REBUS) MODULE =================
// The grid configuration (18 rows x 18 cols grid is perfect for our layout)
const CROSSWORD_SIZE = 18;
const crosswordWords = [
  { id: 1, word: "GRAF", r: 1, c: 1, dir: "H", clue: "Structură formată din noduri și muchii." },
  { id: 2, word: "ARC", r: 1, c: 3, dir: "V", clue: "Conexiune orientată care pleacă dintr-un nod și intră în altul." },
  { id: 3, word: "CICLU", r: 3, c: 3, dir: "H", clue: "Lanț simplu în care primul nod coincide cu ultimul." },
  { id: 4, word: "LANT", r: 3, c: 6, dir: "V", clue: "Succesiune de noduri adiacente într-un graf neorientat." },
  { id: 5, word: "TATA", r: 6, c: 6, dir: "H", clue: "Nodul părinte situat direct deasupra nodului curent în arbori." },
  { id: 6, word: "ARBORE", r: 6, c: 9, dir: "V", clue: "Graf neorientat conex și aciclic." },
  { id: 7, word: "MUCHIE", r: 11, c: 4, dir: "H", clue: "Conexiune neorientată între două vârfuri." },
  { id: 8, word: "CONEX", r: 11, c: 6, dir: "V", clue: "Graf neorientat în care există drum între orice două noduri." },
  { id: 9, word: "NOD", r: 13, c: 6, dir: "H", clue: "Element de bază al grafului, numit și vârf." },
  { id: 10, word: "DRUM", r: 13, c: 8, dir: "V", clue: "Traseul într-un graf orientat (succesiune de noduri conectate prin arce)." },
  { id: 11, word: "MATRICE", r: 16, c: 8, dir: "H", clue: "Structură bidimensională de adiacență, simetrică la neorientate." }
];

function initCrossword() {
  const container = document.getElementById("crossword-grid-container");
  const listH = document.getElementById("clues-horizontal");
  const listV = document.getElementById("clues-vertical");

  // Create grid cells model
  const gridCells = Array.from({ length: CROSSWORD_SIZE }, () => 
    Array.from({ length: CROSSWORD_SIZE }, () => null)
  );

  // Map words into cells
  crosswordWords.forEach(w => {
    const len = w.word.length;
    for (let i = 0; i < len; i++) {
      const cr = w.dir === "H" ? w.r : w.r + i;
      const cc = w.dir === "H" ? w.c + i : w.c;
      
      const char = w.word[i];
      if (!gridCells[cr][cc]) {
        gridCells[cr][cc] = {
          char: char,
          wordIndices: [w.id],
          isNumber: (i === 0),
          numberVal: w.id,
          elem: null
        };
      } else {
        gridCells[cr][cc].wordIndices.push(w.id);
        if (i === 0) {
          gridCells[cr][cc].isNumber = true;
          gridCells[cr][cc].numberVal = w.id;
        }
      }
    }
  });

  // Render Grid DOM
  container.style.gridTemplateColumns = `repeat(${CROSSWORD_SIZE}, 32px)`;
  container.style.gridTemplateRows = `repeat(${CROSSWORD_SIZE}, 32px)`;
  container.innerHTML = "";

  for (let r = 0; r < CROSSWORD_SIZE; r++) {
    for (let c = 0; c < CROSSWORD_SIZE; c++) {
      const cellData = gridCells[r][c];
      const div = document.createElement("div");
      div.className = "crossword-cell";
      
      if (cellData) {
        div.classList.add("active-cell");
        
        if (cellData.isNumber) {
          const numSpan = document.createElement("span");
          numSpan.className = "crossword-cell-num";
          numSpan.textContent = cellData.numberVal;
          div.appendChild(numSpan);
        }

        const input = document.createElement("input");
        input.type = "text";
        input.className = "crossword-cell-input";
        input.maxLength = 1;
        input.dataset.row = r;
        input.dataset.col = c;
        
        input.addEventListener("input", (e) => {
          const char = e.target.value.toUpperCase();
          e.target.value = char;
          
          // Check word completion in real time
          checkGridCompletion();
          
          // Auto-focus next cell
          if (char.length === 1) {
            focusNextCell(r, c);
          }
        });

        input.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && e.target.value === "") {
            focusPrevCell(r, c);
          }
        });

        div.appendChild(input);
        cellData.elem = input;
      }
      
      container.appendChild(div);
    }
  }

  // Render Clues List
  listH.innerHTML = "";
  listV.innerHTML = "";
  crosswordWords.forEach(w => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${w.id}.</strong> ${w.clue}`;
    li.addEventListener("click", () => {
      // Focus first cell of word
      if (gridCells[w.r][w.c] && gridCells[w.r][w.c].elem) {
        gridCells[w.r][w.c].elem.focus();
      }
    });

    if (w.dir === "H") {
      listH.appendChild(li);
    } else {
      listV.appendChild(li);
    }
    w.liElement = li;
  });

  function focusNextCell(r, c) {
    // Look right or down based on active word focus
    if (c + 1 < CROSSWORD_SIZE && gridCells[r][c+1]) {
      gridCells[r][c+1].elem.focus();
    } else if (r + 1 < CROSSWORD_SIZE && gridCells[r+1][c]) {
      gridCells[r+1][c].elem.focus();
    }
  }

  function focusPrevCell(r, c) {
    if (c - 1 >= 0 && gridCells[r][c-1]) {
      gridCells[r][c-1].elem.focus();
    } else if (r - 1 >= 0 && gridCells[r-1][c]) {
      gridCells[r-1][c].elem.focus();
    }
  }

  function checkGridCompletion() {
    crosswordWords.forEach(w => {
      let wordComplete = true;
      let wordCorrect = true;

      for (let i = 0; i < w.word.length; i++) {
        const cr = w.dir === "H" ? w.r : w.r + i;
        const cc = w.dir === "H" ? w.c + i : w.c;
        const cell = gridCells[cr][cc];
        
        if (!cell.elem.value) {
          wordComplete = false;
          wordCorrect = false;
          break;
        }
        if (cell.elem.value.toUpperCase() !== cell.char) {
          wordCorrect = false;
        }
      }

      // If word is completely correct, style its cells and cross out clue
      if (wordCorrect) {
        for (let i = 0; i < w.word.length; i++) {
          const cr = w.dir === "H" ? w.r : w.r + i;
          const cc = w.dir === "H" ? w.c + i : w.c;
          gridCells[cr][cc].elem.parentElement.classList.add("correct-word");
        }
        w.liElement.classList.add("completed");
      } else {
        w.liElement.classList.remove("completed");
      }
    });
  }

  document.getElementById("btn-crossword-verify").addEventListener("click", () => {
    let allCorrect = true;
    crosswordWords.forEach(w => {
      for (let i = 0; i < w.word.length; i++) {
        const cr = w.dir === "H" ? w.r : w.r + i;
        const cc = w.dir === "H" ? w.c + i : w.c;
        const cell = gridCells[cr][cc];
        if (cell.elem.value.toUpperCase() !== cell.char) {
          allCorrect = false;
          cell.elem.parentElement.style.borderColor = "var(--danger)";
          setTimeout(() => {
            cell.elem.parentElement.style.borderColor = "var(--border-color)";
          }, 3000);
        }
      }
    });

    if (allCorrect) {
      alert("Felicitări! Rebusul este complet și corect în întregime! 🏆");
    } else {
      alert("Unele litere sunt incorecte sau lipsesc. Căsuțele greșite au fost evidențiate temporar.");
    }
  });

  document.getElementById("btn-crossword-reset").addEventListener("click", () => {
    if (confirm("Ești sigur că vrei să resetezi grila? Toate răspunsurile vor fi șterse.")) {
      for (let r = 0; r < CROSSWORD_SIZE; r++) {
        for (let c = 0; c < CROSSWORD_SIZE; c++) {
          if (gridCells[r][c]) {
            gridCells[r][c].elem.value = "";
            gridCells[r][c].elem.parentElement.classList.remove("correct-word");
          }
        }
      }
      crosswordWords.forEach(w => w.liElement.classList.remove("completed"));
    }
  });
}

// ================= 8. REAL-WORLD APPLICATIONS PRESENTATION =================
const appsShowcaseData = {
  "app-telephony": {
    title: "Rețele de Telefonie & Transmisii",
    desc: "În telecomunicații, turnurile de telefonie mobilă (antenele) reprezintă <strong>nodurile</strong> grafului, iar undele radio/legăturile de transmisie reprezintă <strong>muchiile</strong>. Datele sunt transmise prin rutarea pachetelor de la o antenă la alta pe drumul cel mai rapid pentru a preveni deconectarea sau lag-ul.",
    model: "Noduri = Antene / Echipamente celular.<br>Muchii = Conexiuni wireless sau cablu optic.<br>Algoritm: Arbore de acoperire minimă (APM) pentru a conecta toate turnurile cu costuri minime de fibră.",
    simId: "telephony-canvas"
  },
  "app-maps": {
    title: "Hărți Rutiere & Navigație GPS",
    desc: "Aplicații precum Google Maps sau Waze utilizează grafuri orientate cu costuri. Orașele sau intersecțiile rutiere reprezintă <strong>nodurile</strong>, iar străzile reprezintă <strong>arcele</strong>. Costurile pe arce sunt calculate dinamic în funcție de distanță, limite de viteză și traficul în timp real.",
    model: "Noduri = Intersecții / Orașe.<br>Arce = Drumuri cu sens unic/dublu.<br>Algoritm: Dijkstra sau A* pentru determinarea drumului de cost minim în timp real.",
    simId: "routing-canvas"
  },
  "app-railways": {
    title: "Rețele Feroviare (Trenuri)",
    desc: "Rețelele de căi ferate sunt modelate ca grafuri neorientate, unde găriile sunt <strong>nodurile</strong>, iar liniile de cale ferată sunt <strong>muchiile</strong>. Găsirea conexiunii optime de mers al trenurilor utilizează drumurile minime sau calculul fluxului maxim.",
    model: "Noduri = Gări feroviare.<br>Muchii = Căi ferate fizice.<br>Algoritm: Căutare pe grafuri (BFS) pentru a găsi rute cu număr minim de schimbări de tren.",
    simId: "railway-canvas"
  },
  "app-flights": {
    title: "Transport Aerian",
    desc: "Aeroporturile globale sunt <strong>nodurile</strong>, iar zborurile directe planificate reprezintă <strong>arcele orientate</strong>. Companiile aeriene utilizează grafurile pentru optimizarea orarului de zbor și a rotației echipajelor.",
    model: "Noduri = Aeroporturi hub.<br>Arce = Zboruri directe.<br>Algoritm: Sortare topologică și drumuri de cost minim pentru legături optime de escală.",
    simId: "flight-canvas"
  },
  "app-social": {
    title: "Rețele Sociale (Facebook, LinkedIn)",
    desc: "Pe platformele de socializare, utilizatorii sunt <strong>nodurile</strong>, iar prieteniile sunt <strong>muchiile</strong> (la Facebook, unde relația e simetrică - neorientată) sau urmărirea (la Instagram/Twitter, fiind asimetrică - orientată). Sistemul sugerează prieteni noi pe baza nodurilor cu care ai mulți vecini comuni.",
    model: "Noduri = Profiluri utilizatori.<br>Muchii/Arce = Relații de prietenie sau Follow.<br>Algoritm: Coeficient de clustering și BFS pe niveluri (gradul de separare).",
    simId: "social-canvas"
  }
};

function initAppShowcase() {
  const panelContainer = document.getElementById("app-tabs-panels");
  
  // Render Initial (Telephony)
  renderAppPanel("app-telephony");
}

let activeAppAnimation = null;
function renderAppPanel(appKey) {
  // Cancel previous animation loop if any
  if (activeAppAnimation) {
    cancelAnimationFrame(activeAppAnimation);
    activeAppAnimation = null;
  }

  const data = appsShowcaseData[appKey];
  const container = document.getElementById("app-tabs-panels");
  
  container.innerHTML = `
    <div class="app-showcase-grid">
      <div class="card">
        <h3>${data.title}</h3>
        <p style="margin-top: 1rem;">${data.desc}</p>
        
        <div class="problem-section-box" style="margin-top: 1rem; border-left: 3px solid var(--accent-cyan);">
          <strong>Modelare Abstractă:</strong>
          <p style="margin-top: 0.25rem; font-size: 0.85rem; line-height: 1.5; color: var(--text-secondary);">${data.model}</p>
        </div>
      </div>
      
      <div class="app-animation-box">
        <canvas id="${data.simId}" width="400" height="350"></canvas>
      </div>
    </div>
  `;

  // Start Canvas animation loop based on key
  const canvas = document.getElementById(data.simId);
  if (canvas) {
    startAppSimulation(appKey, canvas);
  }
}

function startAppSimulation(appKey, canvas) {
  const ctx = canvas.getContext("2d");
  let width = canvas.width;
  let height = canvas.height;

  // Generic Node setups
  let nodes = [];
  let connections = [];
  let packets = [];

  if (appKey === "app-telephony") {
    // 5 Mobile towers, packets jumping around
    nodes = [
      { x: 80, y: 180, r: 10, label: "Tower 1", signal: 0 },
      { x: 180, y: 80, r: 10, label: "Tower 2", signal: 0 },
      { x: 180, y: 280, r: 10, label: "Tower 3", signal: 0 },
      { x: 300, y: 120, r: 10, label: "Tower 4", signal: 0 },
      { x: 320, y: 220, r: 10, label: "Tower 5", signal: 0 }
    ];
    connections = [
      [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]
    ];
  } else if (appKey === "app-maps") {
    // Dijkstra search visually
    nodes = [
      { x: 60, y: 180, label: "Acasă", cost: 0 },
      { x: 160, y: 80, label: "Strada A", cost: 4 },
      { x: 160, y: 280, label: "Strada B", cost: 2 },
      { x: 260, y: 100, label: "Autostrada", cost: 9 },
      { x: 340, y: 180, label: "Școală", cost: 5 }
    ];
    connections = [
      { from: 0, to: 1, cost: 4 },
      { from: 0, to: 2, cost: 2 },
      { from: 1, to: 3, cost: 5 },
      { from: 2, to: 1, cost: 1 },
      { from: 2, to: 4, cost: 6 },
      { from: 1, to: 4, cost: 3 },
      { from: 3, to: 4, cost: 1 }
    ];
  } else if (appKey === "app-railways") {
    // Star topology hub or train moving along track
    nodes = [
      { x: 200, y: 180, label: "Gara Centrală (Hub)" },
      { x: 80, y: 80, label: "Brașov" },
      { x: 320, y: 80, label: "Constanța" },
      { x: 80, y: 280, label: "Craiova" },
      { x: 320, y: 280, label: "Iași" }
    ];
    connections = [
      [0, 1], [0, 2], [0, 3], [0, 4]
    ];
    // Train simulation variable
    trainProgress = 0;
  } else if (appKey === "app-flights") {
    // Plane flying from Airport to Airport
    nodes = [
      { x: 70, y: 100, label: "OTP (București)" },
      { x: 320, y: 100, label: "LHR (Londra)" },
      { x: 200, y: 280, label: "CDG (Paris)" }
    ];
    connections = [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 0 }
    ];
  } else if (appKey === "app-social") {
    // Network of friends, recommendations
    nodes = [
      { x: 200, y: 185, label: "Tu", color: "var(--accent-cyan)" },
      { x: 120, y: 110, label: "Ion", color: "var(--accent-purple)" },
      { x: 280, y: 110, label: "Ana", color: "var(--accent-purple)" },
      { x: 100, y: 250, label: "Vlad", color: "var(--text-muted)" },
      { x: 300, y: 250, label: "Maria", color: "var(--text-muted)" }
    ];
    connections = [
      [0, 1], [0, 2], [1, 3], [2, 4], [1, 2]
    ];
  }

  let step = 0;
  function animate() {
    ctx.clearRect(0, 0, width, height);
    step++;

    if (appKey === "app-telephony") {
      // Draw links
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      connections.forEach(([u, v]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[u].x, nodes[u].y);
        ctx.lineTo(nodes[v].x, nodes[v].y);
        ctx.stroke();
      });

      // Emit packets from towers
      if (step % 45 === 0) {
        // Random link
        const link = connections[Math.floor(Math.random() * connections.length)];
        packets.push({
          x: nodes[link[0]].x,
          y: nodes[link[0]].y,
          tx: nodes[link[1]].x,
          ty: nodes[link[1]].y,
          progress: 0,
          color: Math.random() > 0.5 ? "var(--accent-cyan)" : "var(--accent-purple)"
        });
      }

      // Move packets
      packets.forEach((p, idx) => {
        p.progress += 0.025;
        let curX = p.x + (p.tx - p.x) * p.progress;
        let curY = p.y + (p.ty - p.y) * p.progress;
        
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.circle ? ctx.circle(curX, curY, 4) : ctx.arc(curX, curY, 4, 0, Math.PI*2);
        ctx.fill();

        if (p.progress >= 1) {
          packets.splice(idx, 1);
        }
      });

      // Draw antennas
      nodes.forEach((node, i) => {
        // Pulse signal circles
        let pulseRadius = 15 + (step + i * 20) % 30;
        let pulseOpacity = 1 - ((step + i * 20) % 30) / 30;
        ctx.strokeStyle = `rgba(0, 242, 254, ${pulseOpacity * 0.3})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, pulseRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Tower body
        ctx.fillStyle = "var(--accent-cyan)";
        ctx.beginPath();
        ctx.arc(node.x, node.y, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "var(--text-secondary)";
        ctx.font = "10px Outfit";
        ctx.fillText(node.label, node.x - 20, node.y - 12);
      });
    }

    else if (appKey === "app-maps") {
      // Draw roads (edges)
      connections.forEach(edge => {
        const u = nodes[edge.from];
        const v = nodes[edge.to];
        
        // Highlight shortest path edges (e.g. 0->2, 2->1, 1->4)
        const isOptimal = (edge.from===0 && edge.to===2) || (edge.from===2 && edge.to===1) || (edge.from===1 && edge.to===4);
        
        ctx.strokeStyle = isOptimal ? "var(--success)" : "rgba(255,255,255,0.06)";
        ctx.lineWidth = isOptimal ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(v.x, v.y);
        ctx.stroke();

        // Draw costs
        ctx.fillStyle = isOptimal ? "var(--success)" : "var(--text-muted)";
        ctx.font = "11px JetBrains Mono";
        ctx.fillText(edge.cost, (u.x + v.x) / 2 - 5, (u.y + v.y) / 2 - 5);
      });

      // Draw cities
      nodes.forEach(node => {
        ctx.fillStyle = "var(--bg-secondary)";
        ctx.strokeStyle = "var(--accent-cyan)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "10px Outfit";
        ctx.fillText(node.label, node.x - 20, node.y - 15);
      });

      // Car indicator anim along path (0->2->1->4)
      let t = (step % 200) / 200;
      let cx = 0, cy = 0;
      if (t < 0.33) {
        let localT = t / 0.33;
        cx = nodes[0].x + (nodes[2].x - nodes[0].x) * localT;
        cy = nodes[0].y + (nodes[2].y - nodes[0].y) * localT;
      } else if (t < 0.66) {
        let localT = (t - 0.33) / 0.33;
        cx = nodes[2].x + (nodes[1].x - nodes[2].x) * localT;
        cy = nodes[2].y + (nodes[1].y - nodes[2].y) * localT;
      } else {
        let localT = (t - 0.66) / 0.34;
        cx = nodes[1].x + (nodes[4].x - nodes[1].x) * localT;
        cy = nodes[1].y + (nodes[4].y - nodes[1].y) * localT;
      }

      ctx.fillStyle = "var(--accent-magenta)";
      ctx.shadowColor = "var(--accent-magenta)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // reset
    }

    else if (appKey === "app-railways") {
      // Draw rails
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      connections.forEach(([u, v]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[u].x, nodes[u].y);
        ctx.lineTo(nodes[v].x, nodes[v].y);
        ctx.stroke();

        // Draw track crossbars
        let dist = Math.hypot(nodes[u].x - nodes[v].x, nodes[u].y - nodes[v].y);
        let numBars = Math.floor(dist / 12);
        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.lineWidth = 1;
        for (let i = 0; i <= numBars; i++) {
          let frac = i / numBars;
          let bx = nodes[u].x + (nodes[v].x - nodes[u].x) * frac;
          let by = nodes[u].y + (nodes[v].y - nodes[u].y) * frac;
          // Normal vector
          let dx = nodes[v].x - nodes[u].x;
          let dy = nodes[v].y - nodes[u].y;
          let len = Math.hypot(dx, dy);
          let nx = -dy / len;
          let ny = dx / len;
          ctx.beginPath();
          ctx.moveTo(bx - nx * 4, by - ny * 4);
          ctx.lineTo(bx + nx * 4, by + ny * 4);
          ctx.stroke();
        }
      });

      // Train motion
      let speed = 0.005;
      let activeTrackIdx = Math.floor((step * speed) % 4);
      let t = ((step * speed) % 4) - activeTrackIdx;
      
      let startNode = nodes[0];
      let endNode = nodes[activeTrackIdx + 1];

      let tx = startNode.x + (endNode.x - startNode.x) * t;
      let ty = startNode.y + (endNode.y - startNode.y) * t;

      // Draw train
      ctx.fillStyle = "var(--accent-purple)";
      ctx.beginPath();
      ctx.arc(tx, ty, 7, 0, Math.PI * 2);
      ctx.fill();

      // Stations
      nodes.forEach(node => {
        ctx.fillStyle = "var(--bg-primary)";
        ctx.strokeStyle = "var(--accent-purple)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.rect(node.x - 8, node.y - 8, 16, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "10px Outfit";
        ctx.fillText(node.label, node.x - 20, node.y - 12);
      });
    }

    else if (appKey === "app-flights") {
      // Draw dotted flights paths
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1.5;
      connections.forEach(edge => {
        const u = nodes[edge.from];
        const v = nodes[edge.to];
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(v.x, v.y);
        ctx.stroke();
        ctx.setLineDash([]); // Reset
      });

      // Fly airplane along paths
      let pathIdx = Math.floor((step * 0.004) % 3);
      let t = ((step * 0.004) % 3) - pathIdx;

      let u = nodes[connections[pathIdx].from];
      let v = nodes[connections[pathIdx].to];

      let px = u.x + (v.x - u.x) * t;
      let py = u.y + (v.y - u.y) * t;

      // Draw airplane icon
      ctx.fillStyle = "var(--accent-cyan)";
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      // Airpots
      nodes.forEach(node => {
        ctx.fillStyle = "var(--bg-secondary)";
        ctx.strokeStyle = "var(--accent-cyan)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "9px Outfit";
        ctx.fillText(node.label, node.x - 30, node.y - 14);
      });
    }

    else if (appKey === "app-social") {
      // Network links
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      connections.forEach(([u, v]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[u].x, nodes[u].y);
        ctx.lineTo(nodes[v].x, nodes[v].y);
        ctx.stroke();
      });

      // Recommend dotted link between Ion and Maria or Vlad and Maria
      ctx.strokeStyle = "var(--accent-purple)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      // Ion is index 1, Maria is index 4. Recommend connection.
      ctx.beginPath();
      ctx.moveTo(nodes[1].x, nodes[1].y);
      ctx.lineTo(nodes[4].x, nodes[4].y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw label "Sugestie"
      ctx.fillStyle = "var(--accent-purple)";
      ctx.font = "9px Outfit";
      ctx.fillText("Sugestie", (nodes[1].x + nodes[4].x)/2 - 15, (nodes[1].y + nodes[4].y)/2 - 5);

      // Draw profiles
      nodes.forEach(node => {
        ctx.fillStyle = "var(--bg-secondary)";
        ctx.strokeStyle = node.color || "var(--text-secondary)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "10px Outfit";
        ctx.fillText(node.label, node.x - 10, node.y + 4);
      });
    }

    activeAppAnimation = requestAnimationFrame(animate);
  }

  animate();
}

// ================= 9. BONUS: INTERACTIVE GRAPH SIMULATOR & TRAVERSALS =================
let simNodes = [];
let simEdges = [];
let simDirected = false;
let simActiveTool = "add-node"; // "add-node", "add-edge", "delete"
let selectedNodeForEdge = null;
let runSimulationTimeout = null;

// Node statuses for simulation visual coloring
let simNodeColors = {}; // node.id -> hexColor

function initSimulator() {
  const canvas = document.getElementById("simulator-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const btnAddNode = document.getElementById("tool-add-node");
  const btnAddEdge = document.getElementById("tool-add-edge");
  const btnDelete = document.getElementById("tool-delete");
  const btnToggleDirected = document.getElementById("btn-toggle-directed");
  const btnClearCanvas = document.getElementById("btn-clear-canvas");
  const selectStartNode = document.getElementById("select-start-node");
  const btnRunBFS = document.getElementById("btn-run-bfs");
  const btnRunDFS = document.getElementById("btn-run-dfs");
  const btnRunDijkstra = document.getElementById("btn-run-dijkstra");

  // Tool Selection
  btnAddNode.addEventListener("click", () => setTool("add-node"));
  btnAddEdge.addEventListener("click", () => setTool("add-edge"));
  btnDelete.addEventListener("click", () => setTool("delete"));

  function setTool(tool) {
    simActiveTool = tool;
    btnAddNode.classList.remove("active");
    btnAddEdge.classList.remove("active");
    btnDelete.classList.remove("active");
    selectedNodeForEdge = null;

    if (tool === "add-node") {
      btnAddNode.classList.add("active");
      setSimulatorInstruction("Apasă oriunde pe spațiul de lucru pentru a adăuga un nod.");
    } else if (tool === "add-edge") {
      btnAddEdge.classList.add("active");
      setSimulatorInstruction("Apasă pe nodul sursă și trage până la nodul destinație pentru a trasa o conexiune.");
    } else if (tool === "delete") {
      btnDelete.classList.add("active");
      setSimulatorInstruction("Apasă pe orice nod sau conexiune pentru a le șterge.");
    }
    drawSimulator();
  }

  // Toggle Directed/Undirected
  btnToggleDirected.addEventListener("click", () => {
    simDirected = !simDirected;
    document.getElementById("directed-status-txt").textContent = simDirected ? "Tip: Orientat" : "Tip: Neorientat";
    
    // Clear paths or run outputs
    resetSimulationState();
    logSim("Modificări: Graful a fost convertit la " + (simDirected ? "ORIENTAT" : "NEORIENTAT"), "info");
    
    updateSimulatorData();
    drawSimulator();
  });

  // Clear Canvas
  btnClearCanvas.addEventListener("click", () => {
    simNodes = [];
    simEdges = [];
    selectedNodeForEdge = null;
    resetSimulationState();
    logSim("Spațiul de lucru a fost curățat.", "info");
    updateSimulatorData();
    drawSimulator();
  });

  // Canvas events
  canvas.addEventListener("mousedown", handleCanvasMouseDown);
  canvas.addEventListener("mousemove", handleCanvasMouseMove);
  canvas.addEventListener("mouseup", handleCanvasMouseUp);

  let isDraggingNode = null;

  function handleCanvasMouseDown(e) {
    // Stop any active BFS/DFS visual runs
    if (runSimulationTimeout) {
      clearTimeout(runSimulationTimeout);
      resetSimulationVisualsOnly();
    }

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const clickedNode = findNodeAt(mx, my);

    if (simActiveTool === "add-node") {
      if (clickedNode) {
        // Dragging existing node
        isDraggingNode = clickedNode;
      } else {
        // Create new node
        const label = (simNodes.length > 0) ? (Math.max(...simNodes.map(n => parseInt(n.label))) + 1).toString() : "1";
        const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
        simNodes.push({ id, x: mx, y: my, label });
        logSim(`A fost adăugat nodul ${label}.`, "success");
        updateSimulatorData();
        drawSimulator();
      }
    } 
    
    else if (simActiveTool === "add-edge") {
      if (clickedNode) {
        selectedNodeForEdge = clickedNode;
      }
    } 
    
    else if (simActiveTool === "delete") {
      if (clickedNode) {
        // Delete Node and incident edges
        simNodes = simNodes.filter(n => n.id !== clickedNode.id);
        simEdges = simEdges.filter(edge => edge.from !== clickedNode.id && edge.to !== clickedNode.id);
        logSim(`Nodul ${clickedNode.label} a fost șters împreună cu conexiunile sale.`, "info");
        updateSimulatorData();
        drawSimulator();
      } else {
        // Check if edge is clicked
        const clickedEdgeIdx = findEdgeAt(mx, my);
        if (clickedEdgeIdx !== -1) {
          simEdges.splice(clickedEdgeIdx, 1);
          logSim(`Conexiunea a fost ștearsă.`, "info");
          updateSimulatorData();
          drawSimulator();
        }
      }
    }
  }

  let dragX = 0;
  let dragY = 0;
  function handleCanvasMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (isDraggingNode) {
      isDraggingNode.x = mx;
      isDraggingNode.y = my;
      drawSimulator();
    }
  }

  function handleCanvasMouseUp(e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (isDraggingNode) {
      isDraggingNode = null;
    }

    if (simActiveTool === "add-edge" && selectedNodeForEdge) {
      const targetNode = findNodeAt(mx, my);
      if (targetNode && targetNode.id !== selectedNodeForEdge.id) {
        // Check if edge already exists
        const exists = simEdges.some(edge => 
          (edge.from === selectedNodeForEdge.id && edge.to === targetNode.id) ||
          (!simDirected && edge.from === targetNode.id && edge.to === selectedNodeForEdge.id)
        );

        if (!exists) {
          // Ask for weights in Dijkstra mode, or default to 1
          let weight = 1;
          const userWeight = prompt("Introduceți costul / ponderea acestei muchii (implicit 1):", "1");
          if (userWeight !== null) {
            let parsed = parseInt(userWeight);
            if (!isNaN(parsed) && parsed > 0) {
              weight = parsed;
            }
          }

          simEdges.push({ from: selectedNodeForEdge.id, to: targetNode.id, weight });
          logSim(`Conexiune adăugată: ${selectedNodeForEdge.label} ${simDirected ? "→" : "—"} ${targetNode.label} (cost ${weight})`, "success");
          updateSimulatorData();
        }
      }
      selectedNodeForEdge = null;
      drawSimulator();
    }
  }

  function findNodeAt(x, y) {
    return simNodes.find(node => Math.hypot(node.x - x, node.y - y) < 18);
  }

  function findEdgeAt(x, y) {
    // Find edge where distance from click coordinate to line is small
    for (let i = 0; i < simEdges.length; i++) {
      const edge = simEdges[i];
      const u = simNodes.find(n => n.id === edge.from);
      const v = simNodes.find(n => n.id === edge.to);
      if (!u || !v) continue;

      // Distance from point to line segment
      const dist = distToSegment({ x, y }, u, v);
      if (dist < 6) return i;
    }
    return -1;
  }

  function distToSegment(p, v, w) {
    const l2 = Math.hypot(v.x - w.x, v.y - w.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  }

  // Visualizer Run Triggers
  btnRunBFS.addEventListener("click", () => runTraversal("BFS"));
  btnRunDFS.addEventListener("click", () => runTraversal("DFS"));
  btnRunDijkstra.addEventListener("click", () => runDijkstraSearch());

  function runTraversal(type) {
    resetSimulationVisualsOnly();
    const startVal = selectStartNode.value;
    if (!startVal) {
      alert("Te rugăm să selectezi un nod de pornire!");
      return;
    }

    const startNode = simNodes.find(n => n.id === startVal);
    if (!startNode) return;

    logSim(`Pornire algoritm parcurgere ${type} din nodul ${startNode.label}...`, "active-step");
    document.getElementById("ds-type-label").textContent = type === "BFS" ? "Coada (FIFO) - [stânga e front]:" : "Stiva (LIFO) - [dreapta e top]:";

    let visitedOrder = [];
    let stateQueueStack = [];
    let visitedSet = new Set();

    // Setup visual colors
    simNodes.forEach(n => simNodeColors[n.id] = "#fff");

    if (type === "BFS") {
      stateQueueStack.push(startNode.id);
      visitedSet.add(startNode.id);
      simNodeColors[startNode.id] = "var(--accent-cyan)"; // queued state
      updateDSQueueStack(stateQueueStack);

      function stepBFS() {
        if (stateQueueStack.length === 0) {
          logSim("BFS Finalizat! Toate nodurile accesibile au fost vizitate.", "success");
          return;
        }

        const currId = stateQueueStack.shift();
        const node = simNodes.find(n => n.id === currId);
        
        simNodeColors[currId] = "var(--success)"; // visited
        visitedOrder.push(node.label);
        updateDSVisited(visitedOrder);
        
        logSim(`Vizităm nodul ${node.label}. Explorăm vecinii săi.`, "active-step");

        // Neighbors
        let neighbors = getNeighborsOf(currId);
        neighbors.forEach(nId => {
          if (!visitedSet.has(nId)) {
            visitedSet.add(nId);
            stateQueueStack.push(nId);
            simNodeColors[nId] = "var(--accent-cyan)"; // queued
            const neighborNode = simNodes.find(n => n.id === nId);
            logSim(`Vecinul ${neighborNode.label} a fost adăugat în coadă.`, "info");
          }
        });

        updateDSQueueStack(stateQueueStack);
        drawSimulator();

        runSimulationTimeout = setTimeout(stepBFS, 1500);
      }
      stepBFS();
    }
    
    else if (type === "DFS") {
      stateQueueStack.push(startNode.id);
      simNodeColors[startNode.id] = "var(--accent-purple)"; // active stack state
      updateDSQueueStack(stateQueueStack);

      function stepDFS() {
        if (stateQueueStack.length === 0) {
          logSim("DFS Finalizat! Toate nodurile accesibile au fost vizitate.", "success");
          return;
        }

        const currId = stateQueueStack.pop();
        const node = simNodes.find(n => n.id === currId);
        
        if (!visitedSet.has(currId)) {
          visitedSet.add(currId);
          simNodeColors[currId] = "var(--success)"; // visited
          visitedOrder.push(node.label);
          updateDSVisited(visitedOrder);
          
          logSim(`Vizităm nodul ${node.label}. Explorăm vecinii săi.`, "active-step");

          // Neighbors
          let neighbors = getNeighborsOf(currId);
          // Push neighbors in reverse order so we visit lowest node label first (helps clean DFS order)
          neighbors.slice().reverse().forEach(nId => {
            if (!visitedSet.has(nId)) {
              stateQueueStack.push(nId);
              simNodeColors[nId] = "var(--accent-purple)"; // queued in stack
              const neighborNode = simNodes.find(n => n.id === nId);
              logSim(`Vecinul ${neighborNode.label} a fost adăugat în stivă.`, "info");
            }
          });
        } else {
          logSim(`Nodul ${node.label} este deja vizitat, îl extragem.`, "info");
        }

        updateDSQueueStack(stateQueueStack);
        drawSimulator();

        runSimulationTimeout = setTimeout(stepDFS, 1500);
      }
      stepDFS();
    }
  }

  // Dijkstra Shortest Path Search visualizer
  let activeDijkstraPath = [];
  function runDijkstraSearch() {
    resetSimulationVisualsOnly();
    const startVal = selectStartNode.value;
    if (!startVal) {
      alert("Selectează un nod de pornire în dreapta, apoi dă click pe nodul destinație în spațiul de lucru!");
      return;
    }

    setSimulatorInstruction("Dă click pe orice nod pe canvas pentru a stabili destinația drumului minim.");
    simActiveTool = "select-destination-dijkstra";
    drawSimulator();
  }

  function executeDijkstra(startId, endId) {
    if (simNodes.length === 0) return;

    let dist = {};
    let prev = {};
    let pq = []; // simple array based queue

    simNodes.forEach(node => {
      dist[node.id] = Infinity;
      prev[node.id] = null;
      pq.push(node.id);
    });

    dist[startId] = 0;

    while (pq.length > 0) {
      // Find min dist
      pq.sort((a, b) => dist[a] - dist[b]);
      const currId = pq.shift();

      if (dist[currId] === Infinity) break;
      if (currId === endId) break;

      // Relax edges
      // Outgoing edges of currId
      const outgoing = simEdges.filter(e => {
        if (e.from === currId) return true;
        if (!simDirected && e.to === currId) return true;
        return false;
      });

      outgoing.forEach(edge => {
        const neighborId = edge.from === currId ? edge.to : edge.from;
        const weight = edge.weight;
        const newDist = dist[currId] + weight;

        if (newDist < dist[neighborId]) {
          dist[neighborId] = newDist;
          prev[neighborId] = currId;
        }
      });
    }

    if (dist[endId] === Infinity) {
      logSim(`Nu există drum disponibil între nodurile selectate!`, "error");
      alert("Nu există legătură între aceste noduri.");
      return;
    }

    // Reconstruct path
    let path = [];
    let curr = endId;
    while (curr) {
      path.push(curr);
      curr = prev[curr];
    }
    path.reverse();

    activeDijkstraPath = path;

    // Output cost
    const startNode = simNodes.find(n => n.id === startId);
    const endNode = simNodes.find(n => n.id === endId);
    logSim(`Drumul minim de la ${startNode.label} la ${endNode.label} are costul total: ${dist[endId]}`, "success");
    logSim(`Traseu: ` + path.map(id => simNodes.find(n => n.id === id).label).join(" → "), "info");
    
    // Highlight nodes and edges
    path.forEach(id => {
      simNodeColors[id] = "var(--success)";
    });

    drawSimulator();
  }

  // Helper selectors
  function getNeighborsOf(nodeId) {
    let neighbors = [];
    simEdges.forEach(edge => {
      if (edge.from === nodeId) {
        neighbors.push(edge.to);
      } else if (!simDirected && edge.to === nodeId) {
        neighbors.push(edge.from);
      }
    });

    // Sort neighbors based on target node label value to ensure order consistency
    neighbors.sort((a, b) => {
      const na = simNodes.find(n => n.id === a);
      const nb = simNodes.find(n => n.id === b);
      return parseInt(na.label) - parseInt(nb.label);
    });

    return neighbors;
  }

  function setSimulatorInstruction(text) {
    document.getElementById("canvas-instruction-text").textContent = text;
  }

  // Draw Simulator Canvas Loop
  function drawSimulator() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Edges
    simEdges.forEach(edge => {
      const u = simNodes.find(n => n.id === edge.from);
      const v = simNodes.find(n => n.id === edge.to);
      if (!u || !v) return;

      // Check if this edge is in the active Dijkstra path
      let inDijkstra = false;
      if (activeDijkstraPath.length > 0) {
        for (let i = 0; i < activeDijkstraPath.length - 1; i++) {
          if (
            (activeDijkstraPath[i] === edge.from && activeDijkstraPath[i+1] === edge.to) ||
            (!simDirected && activeDijkstraPath[i] === edge.to && activeDijkstraPath[i+1] === edge.from)
          ) {
            inDijkstra = true;
          }
        }
      }

      ctx.strokeStyle = inDijkstra ? "var(--warning)" : "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = inDijkstra ? 4.5 : 2;

      ctx.beginPath();
      ctx.moveTo(u.x, u.y);
      ctx.lineTo(v.x, v.y);
      ctx.stroke();

      // Weight tag if not default or weighted
      if (edge.weight > 1 || activeDijkstraPath.length > 0) {
        ctx.fillStyle = inDijkstra ? "var(--warning)" : "var(--text-muted)";
        ctx.font = "10px JetBrains Mono";
        ctx.fillText(edge.weight, (u.x + v.x) / 2 - 4, (u.y + v.y) / 2 - 4);
      }

      // If directed, draw direction arrow
      if (simDirected) {
        drawArrow(ctx, u.x, u.y, v.x, v.y, 18, inDijkstra ? "var(--warning)" : "rgba(255, 255, 255, 0.25)");
      }
    });

    // Draw Nodes
    simNodes.forEach(node => {
      // Glow if colored
      const customCol = simNodeColors[node.id];
      const hasColor = customCol && customCol !== "#fff";

      ctx.fillStyle = "var(--bg-secondary)";
      ctx.strokeStyle = hasColor ? customCol : "var(--accent-cyan)";
      ctx.lineWidth = hasColor ? 3.5 : 2.5;

      if (hasColor) {
        ctx.shadowColor = customCol;
        ctx.shadowBlur = 10;
      }

      ctx.beginPath();
      ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Reset shadows
      ctx.shadowBlur = 0;

      // Label
      ctx.fillStyle = "#fff";
      ctx.font = "bold 13px Outfit";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.label, node.x, node.y + 1);
    });
  }

  function drawArrow(context, fromx, fromy, tox, toy, r, color) {
    let angle = Math.atan2(toy - fromy, tox - fromx);
    // Draw from node border to node border
    let startx = fromx + r * Math.cos(angle);
    let starty = fromy + r * Math.sin(angle);
    let endx = tox - r * Math.cos(angle);
    let endy = toy - r * Math.sin(angle);

    context.fillStyle = color;
    context.strokeStyle = color;

    // Arrow tip
    let arrowSize = 6;
    context.beginPath();
    context.moveTo(endx, endy);
    context.lineTo(endx - arrowSize * Math.cos(angle - Math.PI / 6), endy - arrowSize * Math.sin(angle - Math.PI / 6));
    context.lineTo(endx - arrowSize * Math.cos(angle + Math.PI / 6), endy - arrowSize * Math.sin(angle + Math.PI / 6));
    context.fill();
  }

  // Update simulator dropdowns, matrix, lists
  function updateSimulatorData() {
    // Populate start node select list
    const prevSel = selectStartNode.value;
    selectStartNode.innerHTML = '<option value="">Alege un nod...</option>';
    
    // Sort nodes by label
    const sorted = simNodes.slice().sort((a,b) => parseInt(a.label) - parseInt(b.label));
    
    sorted.forEach(node => {
      const opt = document.createElement("option");
      opt.value = node.id;
      opt.textContent = `Nodul ${node.label}`;
      selectStartNode.appendChild(opt);
    });

    if (simNodes.some(n => n.id === prevSel)) {
      selectStartNode.value = prevSel;
    }

    // Update real-time Matrix & Lists
    const matrixContainer = document.getElementById("sim-matrix-table");
    const listBox = document.getElementById("sim-list-box");

    if (simNodes.length === 0) {
      matrixContainer.innerHTML = '<tr><td style="color: var(--text-muted);">Graful este gol. Adăugați noduri.</td></tr>';
      listBox.innerHTML = '<span style="color: var(--text-muted);">Graful este gol.</span>';
      return;
    }

    // Sort to display ordered
    const n = simNodes.length;
    let matrixData = Array.from({ length: n }, () => Array(n).fill(0));

    // Map keys to index
    const idToIdx = {};
    sorted.forEach((node, idx) => {
      idToIdx[node.id] = idx;
    });

    simEdges.forEach(edge => {
      const uIdx = idToIdx[edge.from];
      const vIdx = idToIdx[edge.to];
      if (uIdx !== undefined && vIdx !== undefined) {
        matrixData[uIdx][vIdx] = 1;
        if (!simDirected) {
          matrixData[vIdx][uIdx] = 1;
        }
      }
    });

    // Render Matrix HTML
    let mHtml = '<thead><tr><th></th>';
    sorted.forEach(node => {
      mHtml += `<th>${node.label}</th>`;
    });
    mHtml += '</tr></thead><tbody>';

    for (let i = 0; i < n; i++) {
      mHtml += `<tr><td><strong>${sorted[i].label}</strong></td>`;
      for (let j = 0; j < n; j++) {
        mHtml += `<td class="${matrixData[i][j]===1 ? 'active-val' : ''}">${matrixData[i][j]}</td>`;
      }
      mHtml += '</tr>';
    }
    mHtml += '</tbody>';
    matrixContainer.innerHTML = mHtml;

    // Render List HTML
    let lHtml = "";
    for (let i = 0; i < n; i++) {
      let neighbors = [];
      for (let j = 0; j < n; j++) {
        if (matrixData[i][j] === 1) {
          neighbors.push(sorted[j].label);
        }
      }
      let nStr = neighbors.length > 0 ? neighbors.join(", ") : "Ø";
      lHtml += `<div class="adj-list-row"><span class="list-node">Nodul ${sorted[i].label}</span> <span class="adj-list-arrow">→</span> [ ${nStr} ]</div>`;
    }
    listBox.innerHTML = lHtml;
  }

  // Intercept Canvas clicks when Dijkstra destination picking is active
  canvas.addEventListener("click", (e) => {
    if (simActiveTool === "select-destination-dijkstra") {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const destNode = findNodeAt(mx, my);
      
      if (destNode) {
        const startId = selectStartNode.value;
        if (destNode.id === startId) {
          alert("Nodul destinație este identic cu cel de pornire!");
        } else {
          executeDijkstra(startId, destNode.id);
        }
      }
      setTool("add-node"); // reset tool to default
    }
  });

  // Simulator helper resets
  function resetSimulationState() {
    if (runSimulationTimeout) clearTimeout(runSimulationTimeout);
    simNodeColors = {};
    activeDijkstraPath = [];
    document.getElementById("ds-queue-stack-box").innerHTML = '<span style="color: var(--text-muted); font-size: 0.75rem;">Structură goală</span>';
    document.getElementById("ds-visited-box").innerHTML = '<span style="color: var(--text-muted); font-size: 0.75rem;">Niciun nod vizitat</span>';
  }

  function resetSimulationVisualsOnly() {
    if (runSimulationTimeout) clearTimeout(runSimulationTimeout);
    simNodeColors = {};
    activeDijkstraPath = [];
    drawSimulator();
  }

  function logSim(message, type = "info") {
    const box = document.getElementById("simulation-log");
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    
    // Add current timestamp briefly
    const now = new Date();
    const time = now.toTimeString().split(" ")[0];
    entry.innerHTML = `<span>[${time}]</span> ${message}`;
    
    box.appendChild(entry);
    box.scrollTop = box.scrollHeight;
  }

  function updateDSQueueStack(items) {
    const box = document.getElementById("ds-queue-stack-box");
    if (items.length === 0) {
      box.innerHTML = '<span style="color: var(--text-muted); font-size: 0.75rem;">Structură goală</span>';
      return;
    }
    box.innerHTML = "";
    items.forEach(id => {
      const n = simNodes.find(node => node.id === id);
      if (n) {
        const div = document.createElement("div");
        div.className = "ds-node-box";
        div.textContent = n.label;
        box.appendChild(div);
      }
    });
  }

  function updateDSVisited(labels) {
    const box = document.getElementById("ds-visited-box");
    if (labels.length === 0) {
      box.innerHTML = '<span style="color: var(--text-muted); font-size: 0.75rem;">Niciun nod vizitat</span>';
      return;
    }
    box.innerHTML = "";
    labels.forEach(label => {
      const div = document.createElement("div");
      div.className = "ds-node-box";
      div.style.borderColor = "var(--success)";
      div.style.color = "var(--success)";
      div.style.backgroundColor = "rgba(16, 185, 129, 0.1)";
      div.textContent = label;
      box.appendChild(div);
    });
  }

  // Handle auto resizing
  window.addEventListener("resize", resizeSimulatorCanvas);
  function resizeSimulatorCanvas() {
    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight || 500;
      drawSimulator();
    }
  }

  // Prepopulate Canvas with a small sample graph so users don't start with blank space!
  function loadSampleGraph() {
    simNodes = [
      { id: "1", x: 100, y: 200, label: "1" },
      { id: "2", x: 220, y: 110, label: "2" },
      { id: "3", x: 220, y: 290, label: "3" },
      { id: "4", x: 350, y: 200, label: "4" }
    ];
    simEdges = [
      { from: "1", to: "2", weight: 2 },
      { from: "1", to: "3", weight: 4 },
      { from: "2", to: "3", weight: 1 },
      { from: "2", to: "4", weight: 7 },
      { from: "3", to: "4", weight: 3 }
    ];
    logSim("Graful demonstrativ a fost încărcat automat.", "info");
    updateSimulatorData();
    drawSimulator();
  }

  // Populate first time
  setTimeout(() => {
    resizeSimulatorCanvas();
    loadSampleGraph();
  }, 300);
}

// ================= 10. MEDIA CAROUSEL MODULE =================
const carouselData = [
  { 
    title: "Graf Complet (K5)",
    desc: "Un graf neorientat în care există muchie între oricare două noduri. Numărul total de muchii este dat de formula C(n, 2) = n*(n-1)/2. Pentru n=5, graful K5 are 10 muchii.",
    draw: (ctx, w, h) => {
      const cx = w/2, cy = h/2 - 20, r = 70;
      const points = [];
      for (let i = 0; i < 5; i++) {
        let angle = -Math.PI/2 + (i * 2 * Math.PI / 5);
        points.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), label: (i+1).toString() });
      }
      // Draw edges
      ctx.strokeStyle = "rgba(0, 242, 254, 0.2)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) {
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
      // Draw nodes
      points.forEach(p => {
        ctx.fillStyle = "var(--bg-secondary)";
        ctx.strokeStyle = "var(--accent-cyan)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px Outfit";
        ctx.fillText(p.label, p.x - 3, p.y + 3);
      });
    }
  },
  {
    title: "Arbore cu Rădăcină (Ierarhic)",
    desc: "Arbore în care nodul 1 este rădăcină. Nivelul superior dictează relațiile părinte-fiu. Nodurile 4, 5, 6, 7 sunt frunze.",
    draw: (ctx, w, h) => {
      const nodes = [
        { id: "1", x: w/2, y: 50 },
        { id: "2", x: w/2 - 60, y: 120 },
        { id: "3", x: w/2 + 60, y: 120 },
        { id: "4", x: w/2 - 90, y: 190 },
        { id: "5", x: w/2 - 30, y: 190 },
        { id: "6", x: w/2 + 30, y: 190 },
        { id: "7", x: w/2 + 90, y: 190 }
      ];
      const edges = [
        [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]
      ];
      ctx.strokeStyle = "rgba(139, 92, 246, 0.25)";
      ctx.lineWidth = 2;
      edges.forEach(([u, v]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[u].x, nodes[u].y);
        ctx.lineTo(nodes[v].x, nodes[v].y);
        ctx.stroke();
      });
      nodes.forEach(n => {
        ctx.fillStyle = "var(--bg-secondary)";
        ctx.strokeStyle = "var(--accent-purple)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 11, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 9px Outfit";
        ctx.fillText(n.id, n.x - 3, n.y + 3);
      });
    }
  },
  {
    title: "Graf Bipartit",
    desc: "Graf ale cărui noduri pot fi împărțite în două mulțimi independente A și B, astfel încât orice muchie conectează un nod din A cu un nod din B.",
    draw: (ctx, w, h) => {
      const groupA = [
        { id: "A1", x: w/2 - 70, y: 60, col: "var(--accent-cyan)" },
        { id: "A2", x: w/2 - 70, y: 130, col: "var(--accent-cyan)" },
        { id: "A3", x: w/2 - 70, y: 200, col: "var(--accent-cyan)" }
      ];
      const groupB = [
        { id: "B1", x: w/2 + 70, y: 95, col: "var(--accent-magenta)" },
        { id: "B2", x: w/2 + 70, y: 165, col: "var(--accent-magenta)" }
      ];
      // Draw edges
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1.5;
      groupA.forEach(a => {
        groupB.forEach(b => {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        });
      });
      // Draw nodes
      [...groupA, ...groupB].forEach(n => {
        ctx.fillStyle = "var(--bg-secondary)";
        ctx.strokeStyle = n.col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 12, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "8px Outfit";
        ctx.fillText(n.id, n.x - 6, n.y + 3);
      });
    }
  }
];

let carouselIdx = 0;
function initCarousel() {
  const container = document.getElementById("carousel-slides-container");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  if (!container) return;

  function renderCarousel() {
    container.innerHTML = "";
    carouselData.forEach(item => {
      const slide = document.createElement("div");
      slide.className = "carousel-slide";
      slide.innerHTML = `
        <h3 style="margin-bottom: 0.5rem; color: var(--accent-cyan);">${item.title}</h3>
        <p style="font-size: 0.85rem; max-width: 500px; margin-bottom: 1rem; color: var(--text-secondary);">${item.desc}</p>
        <canvas class="carousel-img" width="550" height="260" style="background-color: var(--bg-secondary); border-radius: 8px; border: 1px solid var(--border-color);"></canvas>
      `;

      // Draw vector contents on canvas
      const canvas = slide.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      setTimeout(() => {
        item.draw(ctx, canvas.width, canvas.height);
      }, 50);

      container.appendChild(slide);
    });
  }

  function updateSlide() {
    container.style.transform = `translateX(-${carouselIdx * 100}%)`;
  }

  prevBtn.addEventListener("click", () => {
    carouselIdx = (carouselIdx > 0) ? carouselIdx - 1 : carouselData.length - 1;
    updateSlide();
  });

  nextBtn.addEventListener("click", () => {
    carouselIdx = (carouselIdx < carouselData.length - 1) ? carouselIdx + 1 : 0;
    updateSlide();
  });

  renderCarousel();
}

// ================= THEME TOGGLE =================
function initThemeToggle() {
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  if (!themeToggleBtn) return;
  const sunIcon = themeToggleBtn.querySelector(".sun-icon");
  const moonIcon = themeToggleBtn.querySelector(".moon-icon");
  const themeToggleText = document.getElementById("theme-toggle-text");

  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    
    if (isLight) {
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
      themeToggleText.textContent = "Mod Întunecat";
      localStorage.setItem("theme", "light");
    } else {
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
      themeToggleText.textContent = "Mod Luminos";
      localStorage.setItem("theme", "dark");
    }
  });

  // check storage
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    sunIcon.style.display = "none";
    moonIcon.style.display = "block";
    themeToggleText.textContent = "Mod Întunecat";
  }
}

// ================= COOKIE CONSENT =================
function initCookieBanner() {
  const cookieBanner = document.getElementById("cookie-banner");
  const acceptCookiesBtn = document.getElementById("btn-accept-cookies");
  if (!cookieBanner || !acceptCookiesBtn) return;

  if (!localStorage.getItem("cookiesAccepted")) {
    setTimeout(() => {
      cookieBanner.classList.add("visible");
    }, 1500);
  }

  acceptCookiesBtn.addEventListener("click", () => {
    localStorage.setItem("cookiesAccepted", "true");
    cookieBanner.classList.remove("visible");
  });
}
