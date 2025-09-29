let db;
const request = indexedDB.open("miniSocialDB", 1);

request.onupgradeneeded = event => {
  db = event.target.result;
  db.createObjectStore("posts", { keyPath: "id", autoIncrement: true });
};

request.onsuccess = event => {
  db = event.target.result;
  loadPosts();
};

function addPost() {
  const content = document.getElementById("postContent").value;
  if (!content.trim()) return;

  const tx = db.transaction("posts", "readwrite");
  tx.objectStore("posts").add({ content, time: new Date().toISOString() });
  tx.oncomplete = () => {
    document.getElementById("postContent").value = "";
    loadPosts();
  };
}

function loadPosts() {
  const tx = db.transaction("posts", "readonly");
  const store = tx.objectStore("posts");
  const req = store.getAll();

  req.onsuccess = () => {
    const posts = req.result.reverse();
    const feed = document.getElementById("feed");
    feed.innerHTML = posts.map(p => `<li>${p.content} <small>(${p.time})</small></li>`).join("");
  };
}

function selfDestruct() {
  const tx = db.transaction("posts", "readwrite");
  tx.objectStore("posts").clear();
  tx.oncomplete = () => {
    document.getElementById("feed").innerHTML = "";
    alert("💣 All posts destroyed!");
  };
}

function backupData() {
  const tx = db.transaction("posts", "readonly");
  const store = tx.objectStore("posts");
  const req = store.getAll();

  req.onsuccess = () => {
    const blob = new Blob([JSON.stringify(req.result)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };
}

function restoreData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const data = JSON.parse(e.target.result);
    const tx = db.transaction("posts", "readwrite");
    const store = tx.objectStore("posts");
    data.forEach(post => store.add(post));
    tx.oncomplete = () => loadPosts();
  };
  reader.readAsText(file);
}