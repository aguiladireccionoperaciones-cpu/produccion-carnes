const API_URL = "https://script.google.com/macros/s/TU_DEPLOY_URL/exec"; // ← PON TU URL AQUÍ

// Estados posibles
const estados = ["Porcionado", "Salmuerizado", "Horneado", "Empacado"];

// Cargar órdenes
async function loadOrders() {
  const res = await fetch(API_URL);
  const orders = await res.json();
  const container = document.getElementById("orders");
  container.innerHTML = "";

  orders.forEach(order => {
    const div = document.createElement("div");
    div.className = "order";
    div.innerHTML = `
      <strong>ID:</strong> ${order.ID}<br>
      <strong>Producto:</strong> ${order.Producto}<br>
      <strong>Estado:</strong> ${order.EstadoActual}<br>
      ${order.EstadoActual === "Empacado" ? `<strong>Cant. Empacada:</strong> ${order.CantEmpacada || "-"}<br>` : ""}
      <div id="btns-${order.ID}"></div>
    `;
    container.appendChild(div);

    // Botones de avance
    const btns = document.getElementById(`btns-${order.ID}`);
    const currentIndex = estados.indexOf(order.EstadoActual);
    if (currentIndex < estados.length - 1) {
      const nextStatus = estados[currentIndex + 1];
      const btn = document.createElement("button");
      btn.className = "status-btn";
      btn.textContent = `→ ${nextStatus}`;
      btn.onclick = () => updateStatus(order.ID, nextStatus);
      btns.appendChild(btn);
    }

    // Si está en "Empacado", permitir editar cantidad
    if (order.EstadoActual === "Empacado") {
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "Nueva cantidad (ej: 98 kg)";
      input.onchange = (e) => {
        updateStatus(order.ID, "Empacado", e.target.value);
      };
      btns.appendChild(input);
    }
  });
}

// Actualizar estado
async function updateStatus(id, estado, cantidad = null) {
  const payload = { action: "update", id, estado };
  if (cantidad) payload.cantidadEmpacada = cantidad;

  await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" }
  });
  alert("Actualizado");
  loadOrders();
}

// Nueva orden
document.getElementById("btnNewOrder").onclick = async () => {
  const producto = prompt("Producto (Llanera / Chicharrón / Pancheta):");
  const cantidad = prompt("Cantidad planificada (ej: 100 kg):");
  if (!producto || !cantidad) return;

  const res = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({ action: "add", producto, cantidadPlanificada: cantidad }),
    headers: { "Content-Type": "application/json" }
  });
  const result = await res.json();
  if (result.success) {
    alert(`Orden creada: ${result.id}`);
    loadOrders();
  } else {
    alert("Error al crear orden");
  }
};

document.getElementById("btnRefresh").onclick = loadOrders;

// Cargar al inicio
loadOrders();