
const CREATOR = {
  name: "Rickelme Alexandre",
  role: "Criador da WorkTab",
  github: "https://github.com/apenask",
  contact: "rickelmealexandre@icloud.com",
  pixKey: "225161c5-c97a-413e-8a20-801fb8d40f02"
};

const DEFAULT_CATEGORIES = ["Estudos", "Trabalho", "Clientes", "Pessoal", "Dev", "Outros"];
const FALLBACK_CATEGORY = "Sem categoria";
const PROJECTS_KEY = "worktab_projects_v7";
const CATEGORIES_KEY = "worktab_categories_v7";
const CATEGORIES_INITIALIZED_KEY = "worktab_categories_initialized_v7";

const projectNameInput = document.getElementById("projectName");
const projectCategory = document.getElementById("projectCategory");
const saveCurrentTabsBtn = document.getElementById("saveCurrentTabsBtn");
const autoNameBtn = document.getElementById("autoNameBtn");
const closeCurrentTabsBtn = document.getElementById("closeCurrentTabsBtn");
const projectsList = document.getElementById("projectsList");
const emptyState = document.getElementById("emptyState");
const projectCount = document.getElementById("projectCount");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const categoryFilters = document.getElementById("categoryFilters");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const clearAllBtn = document.getElementById("clearAllBtn");
const creditsBtn = document.getElementById("creditsBtn");
const manageCategoriesBtn = document.getElementById("manageCategoriesBtn");
const contentSubtitle = document.getElementById("contentSubtitle");

const notice = document.getElementById("notice");
const noticeTitle = document.getElementById("noticeTitle");
const noticeText = document.getElementById("noticeText");
const noticeClose = document.getElementById("noticeClose");

const modalOverlay = document.getElementById("modalOverlay");
const modalBadge = document.getElementById("modalBadge");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalCancel = document.getElementById("modalCancel");
const modalConfirm = document.getElementById("modalConfirm");
const modalInputWrap = document.getElementById("modalInputWrap");
const modalInputLabel = document.getElementById("modalInputLabel");
const modalInput = document.getElementById("modalInput");
const categoriesContent = document.getElementById("categoriesContent");
const newCategoryInput = document.getElementById("newCategoryInput");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const categoriesList = document.getElementById("categoriesList");
const creditsContent = document.getElementById("creditsContent");

const creatorName = document.getElementById("creatorName");
const creatorRole = document.getElementById("creatorRole");
const githubBtn = document.getElementById("githubBtn");
const contactBtn = document.getElementById("contactBtn");
const pixKeyText = document.getElementById("pixKeyText");
const copyPixBtn = document.getElementById("copyPixBtn");

let activeCategory = "Todos";
let noticeTimer = null;
let modalResolver = null;
let modalMode = "confirm";

function generateId() {
  return "project_" + Date.now() + "_" + Math.random().toString(16).slice(2);
}

function normalizeUrl(url) {
  if (!url) return "";
  if (url.startsWith("chrome://")) return "";
  if (url.startsWith("chrome-extension://")) return "";
  if (url.startsWith("edge://")) return "";
  if (url.startsWith("about:")) return "";
  return url;
}

function uniqueTabs(tabs) {
  const seen = new Set();

  return tabs.filter(tab => {
    if (seen.has(tab.url)) return false;
    seen.add(tab.url);
    return true;
  });
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "site";
  }
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function createAutomaticName(tabs) {
  const now = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());

  return `${tabs[0]?.url ? getDomain(tabs[0].url) : "sessao"} • ${now}`;
}

function showNotice(title, text) {
  noticeTitle.textContent = title;
  noticeText.textContent = text;
  notice.classList.remove("hidden");

  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    notice.classList.add("hidden");
  }, 3800);
}

async function getProjects() {
  const data = await chrome.storage.local.get(PROJECTS_KEY);
  return Array.isArray(data[PROJECTS_KEY]) ? data[PROJECTS_KEY] : [];
}

async function setProjects(projects) {
  await chrome.storage.local.set({ [PROJECTS_KEY]: projects });
}

async function ensureCategories() {
  const data = await chrome.storage.local.get([CATEGORIES_INITIALIZED_KEY, CATEGORIES_KEY]);

  if (data[CATEGORIES_INITIALIZED_KEY]) {
    if (!Array.isArray(data[CATEGORIES_KEY])) {
      await chrome.storage.local.set({ [CATEGORIES_KEY]: [FALLBACK_CATEGORY] });
    }
    return;
  }

  await chrome.storage.local.set({
    [CATEGORIES_KEY]: [...DEFAULT_CATEGORIES],
    [CATEGORIES_INITIALIZED_KEY]: true
  });
}

async function getCategories() {
  await ensureCategories();
  const data = await chrome.storage.local.get(CATEGORIES_KEY);
  const saved = Array.isArray(data[CATEGORIES_KEY]) ? data[CATEGORIES_KEY] : [FALLBACK_CATEGORY];
  const cleaned = [...new Set(saved.map(item => String(item).trim()).filter(Boolean))];
  return cleaned.length ? cleaned : [FALLBACK_CATEGORY];
}

async function setCategories(categories) {
  const cleaned = [...new Set(categories.map(item => String(item).trim()).filter(Boolean))];
  await chrome.storage.local.set({
    [CATEGORIES_KEY]: cleaned.length ? cleaned : [FALLBACK_CATEGORY],
    [CATEGORIES_INITIALIZED_KEY]: true
  });
}

async function getCurrentWindowTabs() {
  const tabs = await chrome.tabs.query({ currentWindow: true });

  return tabs
    .map(tab => ({
      title: tab.title || "Sem título",
      url: normalizeUrl(tab.url),
      pinned: Boolean(tab.pinned)
    }))
    .filter(tab => tab.url);
}

async function saveTabsAsProject({ closeAfterSave = false, autoName = false } = {}) {
  const tabs = uniqueTabs(await getCurrentWindowTabs());

  if (!tabs.length) {
    showNotice("Nenhuma aba válida", "Abas internas do navegador são ignoradas.");
    return;
  }

  let name = projectNameInput.value.trim();

  if (!name && (autoName || closeAfterSave)) {
    name = createAutomaticName(tabs);
  }

  if (!name) {
    showNotice("Nome obrigatório", "Digite um nome para o projeto ou use nome automático.");
    projectNameInput.focus();
    return;
  }

  const projects = await getProjects();
  const project = {
    id: generateId(),
    name,
    category: projectCategory.value || FALLBACK_CATEGORY,
    favorite: false,
    tabs,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  projects.unshift(project);
  await setProjects(projects);

  projectNameInput.value = "";
  await renderAll();

  if (closeAfterSave) {
    const closed = await closeTabsFromProject(project);
    showNotice("Projeto salvo", `${project.tabs.length} aba(s) salvas e ${closed} aba(s) fechadas.`);
    return;
  }

  showNotice("Projeto salvo", `${project.tabs.length} aba(s) salvas em “${project.name}”.`);
}

async function openProject(projectId) {
  const project = (await getProjects()).find(item => item.id === projectId);
  if (!project) return;

  for (const tab of project.tabs) {
    await chrome.tabs.create({
      url: tab.url,
      pinned: Boolean(tab.pinned),
      active: false
    });
  }

  showNotice("Projeto aberto", `${project.tabs.length} aba(s) foram abertas.`);
}

async function closeTabsFromProject(project) {
  const currentTabs = await chrome.tabs.query({ currentWindow: true });
  const projectUrls = new Set(project.tabs.map(tab => tab.url));

  const tabsToClose = currentTabs
    .filter(tab => projectUrls.has(tab.url))
    .map(tab => tab.id)
    .filter(Boolean);

  if (tabsToClose.length) {
    await chrome.tabs.remove(tabsToClose);
  }

  return tabsToClose.length;
}

async function closeProjectTabs(projectId) {
  const project = (await getProjects()).find(item => item.id === projectId);
  if (!project) return;

  const closed = await closeTabsFromProject(project);

  if (!closed) {
    showNotice("Nada para fechar", "Não encontrei abas abertas desse projeto na janela atual.");
    return;
  }

  showNotice("Abas fechadas", `${closed} aba(s) foram fechadas.`);
}

async function addCurrentTabsToProject(projectId) {
  const projects = await getProjects();
  const project = projects.find(item => item.id === projectId);
  if (!project) return;

  const currentTabs = await getCurrentWindowTabs();
  const existingUrls = new Set(project.tabs.map(tab => tab.url));
  const newTabs = currentTabs.filter(tab => !existingUrls.has(tab.url));

  if (!newTabs.length) {
    showNotice("Nada novo", "As abas abertas agora já estão salvas nesse projeto.");
    return;
  }

  project.tabs = uniqueTabs([...project.tabs, ...newTabs]);
  project.updatedAt = Date.now();

  await setProjects(projects);
  await renderAll();
  showNotice("Projeto atualizado", `${newTabs.length} nova(s) aba(s) adicionada(s).`);
}

async function toggleFavorite(projectId) {
  const projects = await getProjects();
  const project = projects.find(item => item.id === projectId);
  if (!project) return;

  project.favorite = !project.favorite;
  project.updatedAt = Date.now();
  await setProjects(projects);
  await renderAll();
}

async function renameProject(projectId) {
  const projects = await getProjects();
  const project = projects.find(item => item.id === projectId);
  if (!project) return;

  const value = await askInput({
    title: "Renomear projeto",
    text: "Digite o novo nome do projeto.",
    label: "Novo nome",
    value: project.name,
    confirmText: "Salvar"
  });

  if (!value) return;

  project.name = value;
  project.updatedAt = Date.now();
  await setProjects(projects);
  await renderAll();
  showNotice("Projeto renomeado", `Novo nome: “${value}”.`);
}

async function deleteProject(projectId) {
  const projects = await getProjects();
  const project = projects.find(item => item.id === projectId);
  if (!project) return;

  const ok = await askConfirm({
    title: "Excluir projeto",
    text: `Deseja excluir “${project.name}”? As abas abertas não serão fechadas.`,
    confirmText: "Excluir",
    badge: "×"
  });

  if (!ok) return;

  await setProjects(projects.filter(item => item.id !== projectId));
  await renderAll();
  showNotice("Projeto removido", `“${project.name}” foi excluído.`);
}

function sortProjects(projects) {
  const mode = sortSelect.value;

  return [...projects].sort((a, b) => {
    if (mode === "name") return a.name.localeCompare(b.name);
    if (mode === "favorites") {
      const favDiff = Number(b.favorite) - Number(a.favorite);
      return favDiff || ((b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
    }
    return (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt);
  });
}

function filterProjects(projects) {
  const query = searchInput.value.trim().toLowerCase();

  return projects.filter(project => {
    const categoryMatch = activeCategory === "Todos" || project.category === activeCategory;
    const haystack = [
      project.name,
      project.category,
      ...project.tabs.map(tab => tab.title),
      ...project.tabs.map(tab => tab.url)
    ].join(" ").toLowerCase();

    return categoryMatch && haystack.includes(query);
  });
}

function getCategoryCounts(projects, categories) {
  const all = ["Todos", ...categories];
  const counts = Object.fromEntries(all.map(category => [category, 0]));
  counts.Todos = projects.length;

  projects.forEach(project => {
    const category = project.category || FALLBACK_CATEGORY;
    counts[category] = (counts[category] || 0) + 1;
  });

  return counts;
}

async function renderCategorySelect(categories) {
  const current = projectCategory.value || categories[0] || FALLBACK_CATEGORY;
  projectCategory.innerHTML = "";

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    projectCategory.appendChild(option);
  });

  projectCategory.value = categories.includes(current) ? current : (categories[0] || FALLBACK_CATEGORY);
}

function renderFilters(projects, categories) {
  const allCategories = ["Todos", ...categories];
  const counts = getCategoryCounts(projects, categories);
  categoryFilters.innerHTML = "";

  allCategories.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "filter-pill" + (activeCategory === category ? " active" : "");
    btn.innerHTML = `<span>${category}</span><small>${counts[category] || 0}</small>`;
    btn.addEventListener("click", () => {
      activeCategory = category;
      renderAll();
    });
    categoryFilters.appendChild(btn);
  });
}

function createPreviewItem(tab) {
  const wrap = document.createElement("div");
  wrap.className = "preview-item";

  const badge = document.createElement("div");
  badge.className = "preview-badge";
  badge.textContent = getDomain(tab.url).charAt(0).toUpperCase();

  const body = document.createElement("div");

  const title = document.createElement("div");
  title.className = "preview-title";
  title.textContent = tab.title;

  const domain = document.createElement("div");
  domain.className = "preview-domain";
  domain.textContent = getDomain(tab.url);

  body.append(title, domain);
  wrap.append(badge, body);

  return wrap;
}

function shouldUseCompactCard(project, visibleCount) {
  return visibleCount >= 3 || project.tabs.length >= 8;
}

function createProjectCard(project, visibleCount) {
  const compact = shouldUseCompactCard(project, visibleCount);
  const card = document.createElement("article");
  card.className = "project-card" + (project.favorite ? " favorite" : "") + (compact ? " compact" : "");

  const head = document.createElement("div");
  head.className = "project-head";

  const titleWrap = document.createElement("div");
  titleWrap.className = "project-title-wrap";

  const titleRow = document.createElement("div");
  titleRow.className = "project-title-row";

  const favBtn = document.createElement("button");
  favBtn.className = "star-btn";
  favBtn.textContent = project.favorite ? "★" : "☆";
  favBtn.title = project.favorite ? "Desfavoritar" : "Favoritar";
  favBtn.addEventListener("click", () => toggleFavorite(project.id));

  const title = document.createElement("h4");
  title.className = "project-title";
  title.textContent = project.name;

  titleRow.append(favBtn, title);

  const subline = document.createElement("div");
  subline.className = "project-subline";

  const cat = document.createElement("span");
  cat.className = "tag";
  cat.textContent = project.category || FALLBACK_CATEGORY;

  const meta = document.createElement("span");
  meta.textContent = `${project.tabs.length} aba(s) • ${formatDate(project.updatedAt || project.createdAt)}`;

  subline.append(cat, meta);
  titleWrap.append(titleRow, subline);

  const openBtn = document.createElement("button");
  openBtn.className = "btn btn-primary";
  openBtn.textContent = "Abrir";
  openBtn.addEventListener("click", () => openProject(project.id));

  head.append(titleWrap, openBtn);

  const preview = document.createElement("div");
  preview.className = "preview-list";

  const limit = visibleCount >= 2 ? 2 : 4;
  project.tabs.slice(0, limit).forEach(tab => preview.appendChild(createPreviewItem(tab)));

  if (project.tabs.length > limit) {
    const more = document.createElement("div");
    more.className = "more-line";
    more.textContent = `+ ${project.tabs.length - limit} aba(s) ocultas`;
    preview.appendChild(more);
  }

  const actions = document.createElement("div");
  actions.className = "project-actions";

  const addBtn = document.createElement("button");
  addBtn.className = "btn";
  addBtn.textContent = "+ Abas";
  addBtn.addEventListener("click", () => addCurrentTabsToProject(project.id));

  const closeBtn = document.createElement("button");
  closeBtn.className = "btn";
  closeBtn.textContent = "Fechar";
  closeBtn.addEventListener("click", () => closeProjectTabs(project.id));

  const renameBtn = document.createElement("button");
  renameBtn.className = "btn";
  renameBtn.textContent = "Renomear";
  renameBtn.addEventListener("click", () => renameProject(project.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "btn btn-danger";
  deleteBtn.textContent = "Excluir";
  deleteBtn.addEventListener("click", () => deleteProject(project.id));

  actions.append(addBtn, closeBtn, renameBtn, deleteBtn);
  card.append(head, preview, actions);

  return card;
}

async function renderAll() {
  const projects = await getProjects();
  const categories = await getCategories();

  if (activeCategory !== "Todos" && !categories.includes(activeCategory)) {
    activeCategory = "Todos";
  }

  const visibleProjects = sortProjects(filterProjects(projects));

  await renderCategorySelect(categories);
  renderFilters(projects, categories);

  projectsList.innerHTML = "";
  projectCount.textContent = `${projects.length} projeto${projects.length === 1 ? "" : "s"}`;
  contentSubtitle.textContent = activeCategory === "Todos"
    ? "Seus workspaces salvos."
    : `Exibindo projetos da categoria “${activeCategory}”.`;

  emptyState.style.display = visibleProjects.length ? "none" : "block";
  visibleProjects.forEach(project => projectsList.appendChild(createProjectCard(project, visibleProjects.length)));
}

async function exportProjects(projectsArg = null, filename = "worktab-backup.json") {
  const projects = projectsArg || await getProjects();

  if (!projects.length) {
    showNotice("Nada para exportar", "Você ainda não tem projetos salvos.");
    return;
  }

  const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.replace(/[^\w.-]+/g, "-").toLowerCase();
  a.click();
  URL.revokeObjectURL(url);

  showNotice("Backup exportado", "O arquivo JSON foi baixado.");
}

async function importProjectsFromFile(file) {
  const imported = JSON.parse(await file.text());

  if (!Array.isArray(imported)) {
    showNotice("Backup inválido", "O arquivo não parece ser um backup do WorkTab.");
    return;
  }

  const current = await getProjects();
  const cleaned = imported
    .filter(project => project.name && Array.isArray(project.tabs))
    .map(project => ({
      id: project.id || generateId(),
      name: String(project.name),
      category: project.category || FALLBACK_CATEGORY,
      favorite: Boolean(project.favorite),
      tabs: uniqueTabs(
        project.tabs.map(tab => ({
          title: tab.title || "Sem título",
          url: normalizeUrl(tab.url),
          pinned: Boolean(tab.pinned)
        })).filter(tab => tab.url)
      ),
      createdAt: project.createdAt || Date.now(),
      updatedAt: Date.now()
    }))
    .filter(project => project.tabs.length);

  if (!cleaned.length) {
    showNotice("Nada importado", "Não encontrei projetos válidos nesse arquivo.");
    return;
  }

  const categories = await getCategories();
  const importedCategories = cleaned.map(project => project.category || FALLBACK_CATEGORY);
  await setCategories([...categories, ...importedCategories]);

  await setProjects([...cleaned, ...current]);
  await renderAll();
  showNotice("Backup importado", `${cleaned.length} projeto(s) importado(s).`);
}

async function showCategoriesManager() {
  modalMode = "categories";
  modalBadge.textContent = "+";
  modalTitle.textContent = "Categorias";
  modalText.textContent = "Crie e remova categorias usadas nos projetos.";
  modalInputWrap.classList.add("hidden");
  creditsContent.classList.add("hidden");
  categoriesContent.classList.remove("hidden");
  modalConfirm.classList.add("hidden");
  modalCancel.textContent = "Fechar";
  modalOverlay.classList.remove("hidden");

  await renderCategoriesEditor();
}

async function renderCategoriesEditor() {
  const categories = await getCategories();
  const projects = await getProjects();
  const counts = getCategoryCounts(projects, categories);

  categoriesList.innerHTML = "";

  categories.forEach(category => {
    const row = document.createElement("div");
    row.className = "category-row";

    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = category;

    const count = document.createElement("span");
    count.textContent = `${counts[category] || 0} projeto(s)`;

    info.append(name, count);

    const removeBtn = document.createElement("button");
    removeBtn.className = "btn btn-mini btn-danger";
    removeBtn.textContent = "Remover";
    removeBtn.addEventListener("click", () => removeCategory(category));

    row.append(info, removeBtn);
    categoriesList.appendChild(row);
  });
}

async function addCategory() {
  const value = newCategoryInput.value.trim();

  if (!value) {
    showNotice("Nome obrigatório", "Digite o nome da nova categoria.");
    return;
  }

  const categories = await getCategories();

  if (categories.map(item => item.toLowerCase()).includes(value.toLowerCase())) {
    showNotice("Categoria já existe", "Essa categoria já está cadastrada.");
    return;
  }

  await setCategories([...categories, value]);
  newCategoryInput.value = "";
  await renderCategoriesEditor();
  await renderAll();
  showNotice("Categoria criada", `“${value}” foi adicionada.`);
}

async function removeCategory(category) {
  const currentCategories = await getCategories();
  const remaining = currentCategories.filter(item => item !== category);

  if (!currentCategories.includes(category)) {
    showNotice("Categoria não encontrada", "Essa categoria já não existe mais.");
    return;
  }

  const fallbackTarget = remaining[0] || FALLBACK_CATEGORY;
  const projects = await getProjects();
  const count = projects.filter(project => project.category === category).length;

  if (count > 0) {
    const ok = await askConfirm({
      title: "Remover categoria",
      text: `Existem ${count} projeto(s) nessa categoria. Eles serão movidos para “${fallbackTarget}”.`,
      confirmText: "Mover e remover",
      badge: "!"
    });

    if (!ok) {
      await showCategoriesManager();
      return;
    }

    projects.forEach(project => {
      if (project.category === category) project.category = fallbackTarget;
    });

    await setProjects(projects);
  }

  await setCategories(remaining.length ? remaining : [FALLBACK_CATEGORY]);

  if (projectCategory.value === category) {
    projectCategory.value = fallbackTarget;
  }

  if (activeCategory === category) activeCategory = "Todos";

  await showCategoriesManager();
  await renderAll();
  showNotice("Categoria removida", `“${category}” foi removida.`);
}

function askConfirm({ title, text, confirmText = "Confirmar", badge = "•" }) {
  modalMode = "confirm";
  modalBadge.textContent = badge;
  modalTitle.textContent = title;
  modalText.textContent = text;
  modalInputWrap.classList.add("hidden");
  categoriesContent.classList.add("hidden");
  creditsContent.classList.add("hidden");
  modalConfirm.classList.remove("hidden");
  modalConfirm.textContent = confirmText;
  modalCancel.textContent = "Cancelar";
  modalOverlay.classList.remove("hidden");

  return new Promise(resolve => modalResolver = resolve);
}

function askInput({ title, text, label, value = "", confirmText = "Salvar", badge = "A" }) {
  modalMode = "input";
  modalBadge.textContent = badge;
  modalTitle.textContent = title;
  modalText.textContent = text;
  modalInputLabel.textContent = label;
  modalInput.value = value;
  modalInputWrap.classList.remove("hidden");
  categoriesContent.classList.add("hidden");
  creditsContent.classList.add("hidden");
  modalConfirm.classList.remove("hidden");
  modalConfirm.textContent = confirmText;
  modalCancel.textContent = "Cancelar";
  modalOverlay.classList.remove("hidden");
  setTimeout(() => modalInput.focus(), 60);

  return new Promise(resolve => modalResolver = resolve);
}

function showCredits() {
  modalMode = "credits";
  modalBadge.textContent = "W";
  modalTitle.textContent = "Créditos";
  modalText.textContent = "Informações do criador e formas de apoiar o projeto.";
  modalInputWrap.classList.add("hidden");
  categoriesContent.classList.add("hidden");
  creditsContent.classList.remove("hidden");
  modalConfirm.classList.add("hidden");
  modalCancel.textContent = "Fechar";
  modalOverlay.classList.remove("hidden");

  creatorName.textContent = CREATOR.name;
  creatorRole.textContent = CREATOR.role;
  pixKeyText.textContent = CREATOR.pixKey;
}

function closeModal(value) {
  modalOverlay.classList.add("hidden");

  if (!modalResolver) return;

  if (modalMode === "input") {
    modalResolver(value ? modalInput.value.trim() : null);
  } else {
    modalResolver(value);
  }

  modalResolver = null;
}

saveCurrentTabsBtn.addEventListener("click", () => saveTabsAsProject());
autoNameBtn.addEventListener("click", () => saveTabsAsProject({ autoName: true }));
closeCurrentTabsBtn.addEventListener("click", () => saveTabsAsProject({ closeAfterSave: true }));
searchInput.addEventListener("input", renderAll);
sortSelect.addEventListener("change", renderAll);
exportBtn.addEventListener("click", () => exportProjects());
importBtn.addEventListener("click", () => importFile.click());
creditsBtn.addEventListener("click", showCredits);
manageCategoriesBtn.addEventListener("click", showCategoriesManager);
noticeClose.addEventListener("click", () => notice.classList.add("hidden"));
addCategoryBtn.addEventListener("click", addCategory);
newCategoryInput.addEventListener("keydown", event => {
  if (event.key === "Enter") addCategory();
});

githubBtn.addEventListener("click", () => chrome.tabs.create({ url: CREATOR.github }));
contactBtn.addEventListener("click", () => chrome.tabs.create({ url: CREATOR.contact }));
copyPixBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(CREATOR.pixKey);
  showNotice("Pix copiado", "A chave Pix foi copiada para a área de transferência.");
});

modalCancel.addEventListener("click", () => closeModal(false));
modalConfirm.addEventListener("click", () => closeModal(true));
modalOverlay.addEventListener("click", event => {
  if (event.target === modalOverlay) closeModal(false);
});

importFile.addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    await importProjectsFromFile(file);
  } catch (error) {
    console.error(error);
    showNotice("Erro ao importar", "Não consegui ler esse backup. Verifique se é um JSON válido.");
  } finally {
    importFile.value = "";
  }
});

clearAllBtn.addEventListener("click", async () => {
  const ok = await askConfirm({
    title: "Limpar todos os projetos",
    text: "Isso vai apagar todos os projetos salvos. Suas abas abertas não serão fechadas.",
    confirmText: "Limpar tudo",
    badge: "×"
  });

  if (!ok) return;

  await setProjects([]);
  await renderAll();
  showNotice("Tudo limpo", "Todos os projetos foram removidos.");
});

document.addEventListener("DOMContentLoaded", async () => {
  await ensureCategories();
  await renderAll();
});
