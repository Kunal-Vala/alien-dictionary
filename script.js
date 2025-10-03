let hiddenOrder = "";
let words = [];
let graph = {};
let revealedHint = 0;

// Utility: Topological Sort
function topoSort(words) {
  graph = {};
  let indegree = {};

  // Initialize
  words.forEach(word => {
    for (let ch of word) {
      if (!(ch in graph)) graph[ch] = [];
      if (!(ch in indegree)) indegree[ch] = 0;
    }
  });

  // Build graph
  for (let i = 0; i < words.length - 1; i++) {
    let w1 = words[i], w2 = words[i + 1];
    let minLen = Math.min(w1.length, w2.length);
    for (let j = 0; j < minLen; j++) {
      if (w1[j] !== w2[j]) {
        graph[w1[j]].push(w2[j]);
        indegree[w2[j]]++;
        break;
      }
    }
  }

  // Kahn’s Algorithm
  let queue = Object.keys(indegree).filter(ch => indegree[ch] === 0);
  let order = [];

  while (queue.length) {
    let ch = queue.shift();
    order.push(ch);
    for (let nei of graph[ch]) {
      indegree[nei]--;
      if (indegree[nei] === 0) queue.push(nei);
    }
  }

  if (order.length !== Object.keys(indegree).length) return null;
  return order.join("");
}

// Draw Graph
function drawGraph() {
  let canvas = document.getElementById("graphCanvas");
  let ctx = canvas.getContext("2d");

  // Resize canvas to container width
  canvas.width = canvas.parentElement.offsetWidth;
  canvas.height = 400;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let nodes = Object.keys(graph);
  let angleStep = (2 * Math.PI) / nodes.length;
  let radius = Math.min(canvas.width, canvas.height) / 2 - 50;
  let centerX = canvas.width / 2;
  let centerY = canvas.height / 2;
  let positions = {};

  // Draw nodes in circle
  nodes.forEach((node, i) => {
    let angle = i * angleStep;
    let x = centerX + radius * Math.cos(angle);
    let y = centerY + radius * Math.sin(angle);
    positions[node] = { x, y };

    ctx.beginPath();
    ctx.arc(x, y, 20, 0, 2 * Math.PI);
    ctx.fillStyle = "#00ffcc";
    ctx.fill();
    ctx.strokeStyle = "#333";
    ctx.stroke();

    ctx.fillStyle = "#000";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node, x, y);
  });

  // Draw edges
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  Object.keys(graph).forEach(from => {
    graph[from].forEach(to => {
      let start = positions[from];
      let end = positions[to];
      let dx = end.x - start.x;
      let dy = end.y - start.y;
      let len = Math.sqrt(dx * dx + dy * dy);

      let offsetX = (dx / len) * 20;
      let offsetY = (dy / len) * 20;

      ctx.beginPath();
      ctx.moveTo(start.x + offsetX, start.y + offsetY);
      ctx.lineTo(end.x - offsetX, end.y - offsetY);
      ctx.stroke();

      let angle = Math.atan2(dy, dx);
      ctx.beginPath();
      ctx.moveTo(end.x - offsetX, end.y - offsetY);
      ctx.lineTo(end.x - offsetX - 10 * Math.cos(angle - Math.PI / 6),
                 end.y - offsetY - 10 * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(end.x - offsetX - 10 * Math.cos(angle + Math.PI / 6),
                 end.y - offsetY - 10 * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    });
  });
}


// Hint System
function showHint() {
  let realOrder = topoSort(words);
  if (!realOrder) {
    document.getElementById("hint").innerText = "⚠️ No hints available (invalid dictionary).";
    return;
  }

  revealedHint = Math.min(revealedHint + 1, realOrder.length);
  document.getElementById("hint").innerText =
    "Hint: The first " + revealedHint + " character(s) are " + realOrder.slice(0, revealedHint);
}

// Toggle Graph Visibility
function toggleGraph() {
  let canvas = document.getElementById("graphCanvas");
  if (canvas.style.display === "none") {
    canvas.style.display = "block";
    drawGraph();
  } else {
    canvas.style.display = "none";
  }
}

// New Game
function newGame() {
  let alphabet = ["a", "b", "c", "d", "e", "f"];
  hiddenOrder = alphabet.sort(() => Math.random() - 0.5).join("");

  words = [];
  for (let i = 0; i < 6; i++) {
    let len = Math.floor(Math.random() * 3) + 2;
    let word = "";
    for (let j = 0; j < len; j++) {
      word += hiddenOrder[Math.floor(Math.random() * hiddenOrder.length)];
    }
    words.push(word);
  }

  words.sort((a, b) => {
    let arrA = a.split("").map(c => hiddenOrder.indexOf(c));
    let arrB = b.split("").map(c => hiddenOrder.indexOf(c));
    return arrA.toString().localeCompare(arrB.toString());
  });

  document.getElementById("words").innerHTML = words.map(w => `<span>${w}</span>`).join("");
  document.getElementById("result").innerText = "";
  document.getElementById("hint").innerText = "";
  document.getElementById("guess").value = "";
  document.getElementById("graphCanvas").style.display = "none";
  revealedHint = 0;
  topoSort(words);
}

// Check Guess
function checkGuess() {
  let guess = document.getElementById("guess").value.trim();
  let realOrder = topoSort(words);

  let resultDiv = document.getElementById("result");
  if (!realOrder) {
    resultDiv.innerText = "⚠️ Invalid dictionary (cycle detected).";
    resultDiv.style.color = "orange";
  } else if (guess === realOrder) {
    resultDiv.innerText = "✅ Correct! You cracked the alien code.";
    resultDiv.style.color = "lime";
  } else {
    resultDiv.innerText = `❌ Wrong. Correct order was: ${realOrder}`;
    resultDiv.style.color = "red";
  }
}

// Start first game
newGame();
