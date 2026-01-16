// script.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, orderBy, onSnapshot, doc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Configuração Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCkEAr06STcW8SqV3FD-MlXuosJYPBEdwI",
  authDomain: "baserealdts.firebaseapp.com",
  projectId: "baserealdts",
  storageBucket: "baserealdts.firebasestorage.app",
  messagingSenderId: "107107284033",
  appId: "1:107107284033:web:326005d481b0df034f02c0",
  measurementId: "G-NT19C7QNTC"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const lista = document.getElementById("lista");

// ===================== LOGIN =====================
function login() {
  const email = document.getElementById("user").value;
  const pass = document.getElementById("pass").value;

  signInWithEmailAndPassword(auth, email, pass)
    .then(() => mostrarApp())
    .catch(err => alert(err.message));
}

function logout() {
  signOut(auth).then(() => location.reload());
}

onAuthStateChanged(auth, user => {
  if(user) mostrarApp();
});

// ===================== DASHBOARD =====================
function mostrarApp() {
  document.getElementById("login").style.display = "none";
  document.getElementById("app").style.display = "block";
  carregarServicos();
}

async function adicionarServico() {
  const user = auth.currentUser;
  const tituloValue = document.getElementById("titulo").value;
  const clienteValue = document.getElementById("cliente").value;
  const prazoValue = document.getElementById("prazo").value;
  const statusValue = document.getElementById("status").value;

  if (!tituloValue || !clienteValue || !prazoValue) {
    alert("Preencha todos os campos!");
    return;
  }

  await addDoc(collection(db, "servicos"), {
    uid: user.uid,
    titulo: tituloValue,
    cliente: clienteValue,
    prazo: prazoValue,
    status: statusValue,
    criadoEm: serverTimestamp()
  });

  // Limpar campos
  document.getElementById("titulo").value = "";
  document.getElementById("cliente").value = "";
  document.getElementById("prazo").value = "";
  document.getElementById("status").value = "Pendente";
}

function carregarServicos() {
  const user = auth.currentUser;
  const q = query(collection(db, "servicos"), where("uid", "==", user.uid), orderBy("criadoEm", "desc"));

  onSnapshot(q, snapshot => {
    lista.innerHTML = "";
    snapshot.forEach(docSnap => {
      const s = docSnap.data();
      const card = document.createElement("div");
      card.classList.add("card");
      card.innerHTML = `
        <h3>${s.titulo}</h3>
        <p>Cliente: ${s.cliente}</p>
        <p>Prazo: ${s.prazo}</p>
        <p>Status: ${s.status}</p>
        <button onclick="remover('${docSnap.id}')">Remover</button>
      `;
      lista.appendChild(card);
    });
  });
}

async function remover(id) {
  await deleteDoc(doc(db, "servicos", id));
}
