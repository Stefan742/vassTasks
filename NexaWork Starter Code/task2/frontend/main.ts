
const API = "http://localhost:8080/api/employees";


interface Employee {
    id?: number;
    name: string;
    role: string;
    department: string;
    email: string;
    phone: string;
    avatarUrl: string;
}


function randomAvatarUrl(): string {
    const gender = Math.random() < 0.5 ? "men" : "women";
    const num = Math.floor(Math.random() * 99) + 1;
    return `https://randomuser.me/api/portraits/${gender}/${num}.jpg`;
}


async function fetchEmployees(): Promise<Employee[]> {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Failed to load employees");
    return res.json();
}

async function createEmployee(data: Omit<Employee, "id">): Promise<Employee> {
    const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err.errors ?? []).join(", ") || "Create failed");
    }
    return res.json();
}

async function updateEmployee(id: number, data: Employee): Promise<Employee> {
    const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err.errors ?? []).join(", ") || "Update failed");
    }
    return res.json();
}

async function deleteEmployee(id: number): Promise<void> {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
}


function statusDot(online: boolean): string {
    return online
        ? `<span class="card__status"></span>`
        : `<span class="card__status card__status--offline"></span>`;
}

function renderCard(emp: Employee): string {
    const online = (emp.id ?? 0) % 3 !== 0; // simple visual variation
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


let allEmployees: Employee[] = [];
let activeDept = "All Employees";

function getFiltered(): Employee[] {
    const q = (document.getElementById("search-input") as HTMLInputElement).value
        .toLowerCase()
        .trim();
    return allEmployees.filter((e) => {
        const matchDept =
            activeDept === "All Employees" || e.department === activeDept;
        const matchSearch =
            !q ||
            e.name.toLowerCase().includes(q) ||
            e.role.toLowerCase().includes(q) ||
            e.department.toLowerCase().includes(q);
        return matchDept && matchSearch;
    });
}

function renderGrid(): void {
    const grid = document.getElementById("employee-grid")!;
    const filtered = getFiltered();
    grid.innerHTML = filtered.length
        ? filtered.map(renderCard).join("")
        : `<p style="color:#6b7280;grid-column:1/-1">No employees found.</p>`;
}


function setActiveDept(dept: string): void {
    activeDept = dept;

    document.querySelectorAll(".nav-item").forEach((el) => {
        const text = el.querySelector(".nav-item__left")?.textContent?.trim() ?? "";
        el.classList.toggle("nav-item--active", text === dept);
    });

    document.querySelectorAll(".mobile-nav__chip").forEach((el) => {
        const text = el.textContent?.trim().replace(/\d+$/, "").trim() ?? "";
        el.classList.toggle("mobile-nav__chip--active", text === dept);
    });

    renderGrid();
}


let editingId: number | null = null;

function openModal(emp?: Employee): void {
    editingId = emp?.id ?? null;
    const modal = document.getElementById("employee-modal")!;
    const title = document.getElementById("modal-title")!;
    const errorEl = document.getElementById("modal-error")!;

    title.textContent = emp ? "Edit Employee" : "Add Employee";
    errorEl.textContent = "";
    errorEl.hidden = true;

    (document.getElementById("emp-name") as HTMLInputElement).value =
        emp?.name ?? "";
    (document.getElementById("emp-role") as HTMLInputElement).value =
        emp?.role ?? "";
    (document.getElementById("emp-dept") as HTMLSelectElement).value =
        emp?.department ?? "";
    (document.getElementById("emp-email") as HTMLInputElement).value =
        emp?.email ?? "";
    (document.getElementById("emp-phone") as HTMLInputElement).value =
        emp?.phone ?? "";
    (document.getElementById("emp-avatar") as HTMLInputElement).value =
        emp?.avatarUrl ?? "";

    modal.classList.add("modal--open");
}

function closeModal(): void {
    document.getElementById("employee-modal")!.classList.remove("modal--open");
    editingId = null;
}


async function handleFormSubmit(e: Event): Promise<void> {
    e.preventDefault();
    const errorEl = document.getElementById("modal-error")!;
    errorEl.hidden = true;

    const avatarInput = (
        document.getElementById("emp-avatar") as HTMLInputElement
    ).value.trim();

    const data: Employee = {
        name: (document.getElementById("emp-name") as HTMLInputElement).value.trim(),
        role: (document.getElementById("emp-role") as HTMLInputElement).value.trim(),
        department: (document.getElementById("emp-dept") as HTMLSelectElement).value,
        email: (document.getElementById("emp-email") as HTMLInputElement).value.trim(),
        phone: (document.getElementById("emp-phone") as HTMLInputElement).value.trim(),
        avatarUrl: avatarInput || randomAvatarUrl(),
    };

    try {
        if (editingId !== null) {
            await updateEmployee(editingId, { ...data, id: editingId });
        } else {
            await createEmployee(data);
        }
        closeModal();
        await loadAndRender();
    } catch (err: any) {
        errorEl.textContent = err.message;
        errorEl.hidden = false;
    }
}


async function handleDelete(id: number): Promise<void> {
    if (!confirm("Delete this employee?")) return;
    try {
        await deleteEmployee(id);
        await loadAndRender();
    } catch (err: any) {
        alert(err.message);
    }
}


async function loadAndRender(): Promise<void> {
    try {
        allEmployees = await fetchEmployees();
        updateCounts();
        renderGrid();
    } catch {
        document.getElementById("employee-grid")!.innerHTML =
            `<p style="color:red;grid-column:1/-1">⚠ Could not connect to backend. Make sure Spring Boot is running on port 8080.</p>`;
    }
}

function updateCounts(): void {
    const deptCounts: Record<string, number> = { "All Employees": allEmployees.length };
    allEmployees.forEach((e) => {
        deptCounts[e.department] = (deptCounts[e.department] ?? 0) + 1;
    });

    document.querySelectorAll(".nav-item").forEach((el) => {
        const name = el.querySelector(".nav-item__left")?.textContent?.trim() ?? "";
        const badge = el.querySelector(".nav-item__count");
        if (badge && deptCounts[name] !== undefined) {
            badge.textContent = String(deptCounts[name]);
        }
    });

    document.querySelectorAll(".mobile-nav__chip").forEach((el) => {
        const name = el.textContent?.trim().replace(/\d+$/, "").trim() ?? "";
        const badge = el.querySelector(".mobile-nav__count");
        if (badge && deptCounts[name] !== undefined) {
            badge.textContent = String(deptCounts[name]);
        }
    });

    document.querySelector(".page-header__subtitle")!.textContent =
        `Manage and view all ${allEmployees.length} employees across your organisation.`;
}


document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("add-employee-btn")!.addEventListener("click", () => openModal());

    document.getElementById("modal-close")!.addEventListener("click", closeModal);
    document.getElementById("modal-cancel")!.addEventListener("click", closeModal);

    document.getElementById("employee-modal")!.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).id === "employee-modal") closeModal();
    });

    document.getElementById("employee-form")!.addEventListener("submit", handleFormSubmit);

    document.getElementById("search-input")!.addEventListener("input", renderGrid);

    document.querySelectorAll(".nav-item").forEach((el) => {
        el.addEventListener("click", () => {
            const name = el.querySelector(".nav-item__left")?.textContent?.trim() ?? "";
            setActiveDept(name);
        });
    });

    document.querySelectorAll(".mobile-nav__chip").forEach((el) => {
        el.addEventListener("click", () => {
            const name = el.textContent?.trim().replace(/\d+$/, "").trim() ?? "";
            setActiveDept(name);
        });
    });

    document.getElementById("employee-grid")!.addEventListener("click", (e) => {
        const target = e.target as HTMLElement;
        const editBtn = target.closest(".btn-edit") as HTMLElement | null;
        const delBtn = target.closest(".btn-delete") as HTMLElement | null;

        if (editBtn) {
            const id = Number(editBtn.dataset.id);
            const emp = allEmployees.find((x) => x.id === id);
            if (emp) openModal(emp);
        }
        if (delBtn) {
            handleDelete(Number(delBtn.dataset.id));
        }
    });

    loadAndRender();
});