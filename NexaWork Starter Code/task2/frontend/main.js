"use strict";
const API = "http://localhost:8080/api/employees";
function randomAvatarUrl() {
    const gender = Math.random() < 0.5 ? "men" : "women";
    const num = Math.floor(Math.random() * 99) + 1;
    return `https://randomuser.me/api/portraits/${gender}/${num}.jpg`;
}
async function fetchEmployees() {
    const res = await fetch(API);
    if (!res.ok)
        throw new Error("Failed to load employees");
    return res.json();
}
async function createEmployee(data) {
    var _a;
    const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(((_a = err.errors) !== null && _a !== void 0 ? _a : []).join(", ") || "Create failed");
    }
    return res.json();
}
async function updateEmployee(id, data) {
    var _a;
    const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(((_a = err.errors) !== null && _a !== void 0 ? _a : []).join(", ") || "Update failed");
    }
    return res.json();
}
async function deleteEmployee(id) {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok)
        throw new Error("Delete failed");
}
function statusDot(online) {
    return online
        ? `<span class="card__status"></span>`
        : `<span class="card__status card__status--offline"></span>`;
}
function renderCard(emp) {
    var _a;
    const online = ((_a = emp.id) !== null && _a !== void 0 ? _a : 0) % 3 !== 0; // simple visual variation
    return `
    <li class="card" data-id="${emp.id}">
      <div class="card__top">
        <div class="card__avatar-wrap">
          <img class="card__avatar" src="${emp.avatarUrl}" alt="${emp.name}"
               onerror="this.src='https://randomuser.me/api/portraits/lego/1.jpg'" />
          ${statusDot(online)}
        </div>
        <h2 class="card__name">${emp.name}</h2>
        <p class="card__role">${emp.role}</p>
        <span class="badge">${emp.department}</span>
      </div>
      <div class="card__body">
        <div class="contact-row">
          <iconify-icon icon="lucide:mail"></iconify-icon>
          <span class="contact-row__text">${emp.email}</span>
        </div>
        <div class="contact-row">
          <iconify-icon icon="lucide:phone"></iconify-icon>
          <span class="contact-row__text">${emp.phone || "—"}</span>
        </div>
      </div>
      <div class="card__footer">
        <button class="card__btn btn-edit" data-id="${emp.id}">
          <iconify-icon icon="lucide:pencil"></iconify-icon>
          Edit
        </button>
        <button class="card__btn btn-delete" data-id="${emp.id}">
          <iconify-icon icon="lucide:trash-2"></iconify-icon>
          Delete
        </button>
      </div>
    </li>`;
}
let allEmployees = [];
let activeDept = "All Employees";
function getFiltered() {
    const q = document.getElementById("search-input").value
        .toLowerCase()
        .trim();
    return allEmployees.filter((e) => {
        const matchDept = activeDept === "All Employees" || e.department === activeDept;
        const matchSearch = !q ||
            e.name.toLowerCase().includes(q) ||
            e.role.toLowerCase().includes(q) ||
            e.department.toLowerCase().includes(q);
        return matchDept && matchSearch;
    });
}
function renderGrid() {
    const grid = document.getElementById("employee-grid");
    const filtered = getFiltered();
    grid.innerHTML = filtered.length
        ? filtered.map(renderCard).join("")
        : `<p style="color:#6b7280;grid-column:1/-1">No employees found.</p>`;
}
function setActiveDept(dept) {
    activeDept = dept;
    document.querySelectorAll(".nav-item").forEach((el) => {
        var _a, _b, _c;
        const text = (_c = (_b = (_a = el.querySelector(".nav-item__left")) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) !== null && _c !== void 0 ? _c : "";
        el.classList.toggle("nav-item--active", text === dept);
    });
    document.querySelectorAll(".mobile-nav__chip").forEach((el) => {
        var _a, _b;
        const text = (_b = (_a = el.textContent) === null || _a === void 0 ? void 0 : _a.trim().replace(/\d+$/, "").trim()) !== null && _b !== void 0 ? _b : "";
        el.classList.toggle("mobile-nav__chip--active", text === dept);
    });
    renderGrid();
}
let editingId = null;
function openModal(emp) {
    var _a, _b, _c, _d, _e, _f, _g;
    editingId = (_a = emp === null || emp === void 0 ? void 0 : emp.id) !== null && _a !== void 0 ? _a : null;
    const modal = document.getElementById("employee-modal");
    const title = document.getElementById("modal-title");
    const errorEl = document.getElementById("modal-error");
    title.textContent = emp ? "Edit Employee" : "Add Employee";
    errorEl.textContent = "";
    errorEl.hidden = true;
    document.getElementById("emp-name").value =
        (_b = emp === null || emp === void 0 ? void 0 : emp.name) !== null && _b !== void 0 ? _b : "";
    document.getElementById("emp-role").value =
        (_c = emp === null || emp === void 0 ? void 0 : emp.role) !== null && _c !== void 0 ? _c : "";
    document.getElementById("emp-dept").value =
        (_d = emp === null || emp === void 0 ? void 0 : emp.department) !== null && _d !== void 0 ? _d : "";
    document.getElementById("emp-email").value =
        (_e = emp === null || emp === void 0 ? void 0 : emp.email) !== null && _e !== void 0 ? _e : "";
    document.getElementById("emp-phone").value =
        (_f = emp === null || emp === void 0 ? void 0 : emp.phone) !== null && _f !== void 0 ? _f : "";
    document.getElementById("emp-avatar").value =
        (_g = emp === null || emp === void 0 ? void 0 : emp.avatarUrl) !== null && _g !== void 0 ? _g : "";
    modal.classList.add("modal--open");
}
function closeModal() {
    document.getElementById("employee-modal").classList.remove("modal--open");
    editingId = null;
}
async function handleFormSubmit(e) {
    e.preventDefault();
    const errorEl = document.getElementById("modal-error");
    errorEl.hidden = true;
    const avatarInput = document.getElementById("emp-avatar").value.trim();
    const data = {
        name: document.getElementById("emp-name").value.trim(),
        role: document.getElementById("emp-role").value.trim(),
        department: document.getElementById("emp-dept").value,
        email: document.getElementById("emp-email").value.trim(),
        phone: document.getElementById("emp-phone").value.trim(),
        avatarUrl: avatarInput || randomAvatarUrl(),
    };
    try {
        if (editingId !== null) {
            await updateEmployee(editingId, Object.assign(Object.assign({}, data), { id: editingId }));
        }
        else {
            await createEmployee(data);
        }
        closeModal();
        await loadAndRender();
    }
    catch (err) {
        errorEl.textContent = err.message;
        errorEl.hidden = false;
    }
}
async function handleDelete(id) {
    if (!confirm("Delete this employee?"))
        return;
    try {
        await deleteEmployee(id);
        await loadAndRender();
    }
    catch (err) {
        alert(err.message);
    }
}
async function loadAndRender() {
    try {
        allEmployees = await fetchEmployees();
        updateCounts();
        renderGrid();
    }
    catch (_a) {
        document.getElementById("employee-grid").innerHTML =
            `<p style="color:red;grid-column:1/-1">⚠ Could not connect to backend. Make sure Spring Boot is running on port 8080.</p>`;
    }
}
function updateCounts() {
    const deptCounts = { "All Employees": allEmployees.length };
    allEmployees.forEach((e) => {
        var _a;
        deptCounts[e.department] = ((_a = deptCounts[e.department]) !== null && _a !== void 0 ? _a : 0) + 1;
    });
    document.querySelectorAll(".nav-item").forEach((el) => {
        var _a, _b, _c;
        const name = (_c = (_b = (_a = el.querySelector(".nav-item__left")) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) !== null && _c !== void 0 ? _c : "";
        const badge = el.querySelector(".nav-item__count");
        if (badge && deptCounts[name] !== undefined) {
            badge.textContent = String(deptCounts[name]);
        }
    });
    document.querySelectorAll(".mobile-nav__chip").forEach((el) => {
        var _a, _b;
        const name = (_b = (_a = el.textContent) === null || _a === void 0 ? void 0 : _a.trim().replace(/\d+$/, "").trim()) !== null && _b !== void 0 ? _b : "";
        const badge = el.querySelector(".mobile-nav__count");
        if (badge && deptCounts[name] !== undefined) {
            badge.textContent = String(deptCounts[name]);
        }
    });
    document.querySelector(".page-header__subtitle").textContent =
        `Manage and view all ${allEmployees.length} employees across your organisation.`;
}
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("add-employee-btn").addEventListener("click", () => openModal());
    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-cancel").addEventListener("click", closeModal);
    document.getElementById("employee-modal").addEventListener("click", (e) => {
        if (e.target.id === "employee-modal")
            closeModal();
    });
    document.getElementById("employee-form").addEventListener("submit", handleFormSubmit);
    document.getElementById("search-input").addEventListener("input", renderGrid);
    document.querySelectorAll(".nav-item").forEach((el) => {
        el.addEventListener("click", () => {
            var _a, _b, _c;
            const name = (_c = (_b = (_a = el.querySelector(".nav-item__left")) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) !== null && _c !== void 0 ? _c : "";
            setActiveDept(name);
        });
    });
    document.querySelectorAll(".mobile-nav__chip").forEach((el) => {
        el.addEventListener("click", () => {
            var _a, _b;
            const name = (_b = (_a = el.textContent) === null || _a === void 0 ? void 0 : _a.trim().replace(/\d+$/, "").trim()) !== null && _b !== void 0 ? _b : "";
            setActiveDept(name);
        });
    });
    document.getElementById("employee-grid").addEventListener("click", (e) => {
        const target = e.target;
        const editBtn = target.closest(".btn-edit");
        const delBtn = target.closest(".btn-delete");
        if (editBtn) {
            const id = Number(editBtn.dataset.id);
            const emp = allEmployees.find((x) => x.id === id);
            if (emp)
                openModal(emp);
        }
        if (delBtn) {
            handleDelete(Number(delBtn.dataset.id));
        }
    });
    loadAndRender();
});
