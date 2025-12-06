const API_URL = "http://localhost:8000";


// =======================
// REGISTRO
// =======================
async function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("reg-name").value;
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;

    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.detail || "Erro ao registrar");
            return;
        }

        localStorage.setItem("access_token", data.access_token);

        alert("Usuário criado!");
        window.location.href = "tasks.html";

    } catch (error) {
        alert("Erro ao conectar ao servidor.");
        console.log(error);
    }
}



// =======================
// LOGIN
// =======================
async function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.detail || "Erro no login");
            return;
        }

        localStorage.setItem("access_token", data.access_token);

        window.location.href = "tasks.html";

    } catch (error) {
        console.error(error);
        alert("Erro ao conectar ao servidor.");
    }
}



// =======================
// CHECK LOGIN
// =======================
function checkLogin() {
    const token = localStorage.getItem("access_token");
    if (!token) window.location.href = "login.html";
}



// =======================
// LOGOUT
// =======================
function logout() {
    localStorage.removeItem("access_token");
    window.location.href = "login.html";
}



// =======================
// CARREGAR TAREFAS
// =======================
async function loadTasks() {
    const token = localStorage.getItem("access_token");

    const response = await fetch(`${API_URL}/tasks`, {
        method: "GET",
        headers: { Authorization: "Bearer " + token }
    });

    if (!response.ok) {
        alert("Erro ao carregar tarefas.");
        return;
    }

    const data = await response.json();

    const list = document.getElementById("taskList");
    list.innerHTML = "";

    data.tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        li.innerHTML = `
            <div class="task-info">
                <h3>${task.title}</h3>
                <p>${task.description || ""}</p>
            </div>
            <div class="task-actions">
                <button onclick="editTask(${task.id})">Editar</button>
                <button onclick="deleteTask(${task.id})">Excluir</button>
            </div>
        `;
        list.appendChild(li);
    });
}



// =======================
// CRIAR TAREFA
// =======================
async function createTask(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value;
    const description = document.getElementById("taskDescription").value;

    const token = localStorage.getItem("access_token");

    const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ title, description })
    });

    if (!response.ok) {
        alert("Erro ao criar tarefa.");
        return;
    }

    document.getElementById("taskTitle").value = "";
    document.getElementById("taskDescription").value = "";

    loadTasks();
}



// =======================
// EDITAR
// =======================
async function editTask(id) {
    const newTitle = prompt("Novo título:");
    const newDesc = prompt("Nova descrição:");

    const token = localStorage.getItem("access_token");

    await fetch(`${API_URL}/tasks/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ title: newTitle, description: newDesc })
    });

    loadTasks();
}



// =======================
// DELETAR
// =======================
async function deleteTask(id) {
    const confirmDelete = confirm("Deseja realmente excluir?");

    if (!confirmDelete) return;

    const token = localStorage.getItem("access_token");

    await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token }
    });

    loadTasks();
}
