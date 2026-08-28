import { useEffect, useState } from "react";

function App() {
    const [systems, setSystems] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [tags, setTags] = useState([]);

    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [selectedTag, setSelectedTag] = useState("");
    const [selectedDepartments, setSelectedDepartments] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [showDepartmentMenu, setShowDepartmentMenu] = useState(false);
    const [showTagMenu, setShowTagMenu] = useState(false);
    const [sortOption, setSortOption] = useState("az");
    const [favoriteSystemIds, setFavoriteSystemIds] = useState(
        JSON.parse(localStorage.getItem("favoriteSystemIds") || "[]")
    );
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

    const [showForm, setShowForm] = useState(false);

    const [newName, setNewName] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [newDepartmentId, setNewDepartmentId] = useState("");

    const [newColor, setNewColor] = useState("Blue");
    const [viewMode, setViewMode] = useState("grid");

    const [newTag, setNewTag] = useState("");
    const [devUrl, setDevUrl] = useState("");
    const [testUrl, setTestUrl] = useState("");
    const [prodUrl, setProdUrl] = useState("");

    const [showAdminLogin, setShowAdminLogin] = useState(false);
    const [adminUsername, setAdminUsername] = useState(
        localStorage.getItem("rememberedAdminUsername") || ""
    );
    const [adminPassword, setAdminPassword] = useState("");
    const [rememberAdmin, setRememberAdmin] = useState(
        !!localStorage.getItem("rememberedAdminUsername")
    );
    const [adminToken, setAdminToken] = useState(
        sessionStorage.getItem("adminToken") || ""
    );

    const [showDepartmentForm, setShowDepartmentForm] = useState(false);

    const [newDepartmentName, setNewDepartmentName] = useState("");

    const [showEditForm, setShowEditForm] = useState(false);
    const [editingSystem, setEditingSystem] = useState(null);

    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editDepartmentId, setEditDepartmentId] = useState("");
    const [editColor, setEditColor] = useState("Blue");
    const [editTag, setEditTag] = useState("");

    const [editDevUrl, setEditDevUrl] = useState("");
    const [editTestUrl, setEditTestUrl] = useState("");
    const [editProdUrl, setEditProdUrl] = useState("");

    const [selectedSystem, setSelectedSystem] = useState(null);
    const [darkMode, setDarkMode] = useState(
        localStorage.getItem("darkMode") === "true"
    );

    useEffect(() => {
        Promise.all([
            fetch("http://localhost:5016/systems").then((res) => res.json()),
            fetch("http://localhost:5016/departments").then((res) => res.json()),
            fetch("http://localhost:5016/tags").then((res) => res.json()),
        ])
            .then(([systemsData, departmentsData, tagsData]) => {
                setSystems(systemsData);
                setDepartments(departmentsData);
                setTags(tagsData);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Veriler alınamadı:", error);
                setLoading(false);
            });
    }, []);

    const uniqueDepartments = departments.filter(
        (department, index, self) =>
            index === self.findIndex(
                (d) => d.name.toLowerCase() === department.name.toLowerCase()
            )
    );

    const uniqueTags = tags.filter(
        (tag, index, self) =>
            index === self.findIndex(
                (t) => t.name.toLowerCase() === tag.name.toLowerCase()
            )
    );

    const toggleFavorite = (systemId) => {
        const updatedFavorites = favoriteSystemIds.includes(systemId)
            ? favoriteSystemIds.filter((id) => id !== systemId)
            : [...favoriteSystemIds, systemId];

        setFavoriteSystemIds(updatedFavorites);

        localStorage.setItem(
            "favoriteSystemIds",
            JSON.stringify(updatedFavorites)
        );
    };

    const filteredSystems = systems.filter((system) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            system.name?.toLowerCase().includes(searchText) ||
            system.description?.toLowerCase().includes(searchText) ||
            system.department?.name?.toLowerCase().includes(searchText) ||
            system.tags?.some((tag) =>
                tag.name?.toLowerCase().includes(searchText)
            );

        const matchesDepartment =
            selectedDepartment === "" ||
            system.department?.id === Number(selectedDepartment);

        const matchesTag =
            selectedTag === "" ||
            system.tags?.some((tag) => tag.id === Number(selectedTag));

        const matchesSidebarDepartments =
            selectedDepartments.length === 0 ||
            selectedDepartments.includes(system.department?.id);

        const matchesSidebarTags =
            selectedTags.length === 0 ||
            system.tags?.some((tag) => selectedTags.includes(tag.id));

        const matchesFavorite =
            !showFavoritesOnly ||
            favoriteSystemIds.includes(system.id);

        return (
            matchesSearch &&
            matchesDepartment &&
            matchesTag &&
            matchesSidebarDepartments &&
            matchesSidebarTags &&
            matchesFavorite
        );
    });

    const sortedSystems = [...filteredSystems].sort((a, b) => {
        const aFavorite = favoriteSystemIds.includes(a.id);
        const bFavorite = favoriteSystemIds.includes(b.id);

        if (aFavorite && !bFavorite) return -1;
        if (!aFavorite && bFavorite) return 1;

        if (sortOption === "az") {
            return a.name.localeCompare(b.name, "tr");
        }

        if (sortOption === "za") {
            return b.name.localeCompare(a.name, "tr");
        }

        if (sortOption === "department") {
            const departmentCompare = (a.department?.name || "").localeCompare(
                b.department?.name || "",
                "tr"
            );

            if (departmentCompare !== 0) {
                return departmentCompare;
            }

            return a.name.localeCompare(b.name, "tr");
        }

        return 0;
    });

    const copyLink = async (url) => {
        try {
            await navigator.clipboard.writeText(url);
            alert("Link kopyalandı.");
        } catch (error) {
            console.error("Link kopyalanamadı:", error);
            alert("Link kopyalanamadı.");
        }
    };

    const openLink = (url) => {
        const confirmed = window.confirm("Bu bağlantıyı açmak istediğine emin misin?");

        if (confirmed) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    const saveSystem = async () => {
        if (!newName.trim()) {
            alert("Sistem adı boş olamaz.");
            return;
        }

        if (!newDepartmentId) {
            alert("Departman seçmelisin.");
            return;
        }

        const newSystem = {
            name: newName,
            description: newDescription,
            departmentId: Number(newDepartmentId),
            color: newColor,
            tags: newTag
                .split(",")
                .map((tag) => tag.trim())
                .filter((tag) => tag !== "")
                .map((tag) => ({ name: tag })),

            links: [
                ...(devUrl.trim()
                    ? [{ environment: "Development", url: devUrl.trim() }]
                    : []),

                ...(testUrl.trim()
                    ? [{ environment: "Test", url: testUrl.trim() }]
                    : []),

                ...(prodUrl.trim()
                    ? [{ environment: "Production", url: prodUrl.trim() }]
                    : []),
            ],
        };

        try {
            const response = await fetch("http://localhost:5016/systems", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify(newSystem),
            });

            if (!response.ok) {
                alert("Sistem kaydedilemedi.");
                return;
            }

            const systemsResponse = await fetch(
                "http://localhost:5016/systems"
            );

            const updatedSystems = await systemsResponse.json();

            setSystems(updatedSystems);

            setNewName("");
            setNewDescription("");
            setNewDepartmentId("");
            setNewTag("");
            setDevUrl("");
            setTestUrl("");
            setProdUrl("");
            setNewColor("Blue");
            setShowForm(false);
        } catch (error) {
            console.error(error);
            alert("Backend bağlantısı kurulamadı.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-xl">Yükleniyor...</p>
            </div>
        );
    }

    const adminLogin = async () => {
        try {
            const response = await fetch("http://localhost:5016/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: adminUsername,
                    password: adminPassword,
                }),
            });

            if (!response.ok) {
                alert("Kullanıcı adı veya şifre yanlış.");
                return;
            }

            const data = await response.json();

            setAdminToken(data.token);
            if (rememberAdmin) {
                localStorage.setItem("rememberedAdminUsername", adminUsername);
            } else {
                localStorage.removeItem("rememberedAdminUsername");
            }
            sessionStorage.setItem("adminToken", data.token);

            setShowAdminLogin(false);

            if (!rememberAdmin) {
                setAdminUsername("");
            }

            setAdminPassword("");
        } catch (error) {
            console.error(error);
            alert("Admin girişi yapılamadı.");
        }
    };
    const adminLogout = () => {
        setAdminToken("");
        sessionStorage.removeItem("adminToken");
    };

    const editSystem = (system) => {
        setEditingSystem(system);

        setEditName(system.name || "");
        setEditDescription(system.description || "");
        setEditDepartmentId(system.departmentId?.toString() || "");
        setEditColor(system.color || "Blue");

        setEditTag(
            system.tags?.map((tag) => tag.name).join(", ") || ""
        );

        const dev = system.links?.find(
            (link) => link.environment === "Development"
        );

        const test = system.links?.find(
            (link) => link.environment === "Test"
        );

        const prod = system.links?.find(
            (link) => link.environment === "Production"
        );

        setEditDevUrl(dev?.url || "");
        setEditTestUrl(test?.url || "");
        setEditProdUrl(prod?.url || "");

        setShowEditForm(true);
    };

    const deleteSystem = async (id) => {
        const confirmed = window.confirm(
            "Bu sistemi silmek istediğine emin misin?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `http://localhost:5016/systems/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${adminToken}`,
                    },
                }
            );

            if (!response.ok) {
                alert("Sistem silinemedi.");
                return;
            }

            setSystems((prev) =>
                prev.filter((system) => system.id !== id)
            );

            setFavoriteSystemIds((prev) => {
                const updatedFavorites = prev.filter((favoriteId) => favoriteId !== id);

                localStorage.setItem(
                    "favoriteSystemIds",
                    JSON.stringify(updatedFavorites)
                );

                return updatedFavorites;
            });

            alert("Sistem silindi.");
        } catch (error) {
            console.error(error);
            alert("Silme işlemi sırasında hata oluştu.");
        }
    };

    const addDepartment = async () => {
        if (!newDepartmentName.trim()) {
            alert("Departman adı boş olamaz.");
            return;
        }

        try {
            const response = await fetch("http://localhost:5016/departments", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({
                    name: newDepartmentName.trim(),
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                alert(errorText || "Departman eklenemedi.");
                return;
            }

            const departmentsResponse = await fetch(
                "http://localhost:5016/departments"
            );

            const updatedDepartments = await departmentsResponse.json();

            setDepartments(updatedDepartments);
            setNewDepartmentName("");
            setShowDepartmentForm(false);

            alert("Departman eklendi.");
        } catch (error) {
            console.error(error);
            alert("Departman eklenirken hata oluştu.");
        }
    };

    const deleteDepartment = async () => {
        if (!newDepartmentId) {
            alert("Önce silmek istediğin departmanı seç.");
            return;
        }

        const confirmed = window.confirm(
            "Seçili departmanı silmek istediğine emin misin?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `http://localhost:5016/departments/${newDepartmentId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${adminToken}`,
                    },
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                alert(errorText || "Departman silinemedi.");
                return;
            }

            setDepartments((prev) =>
                prev.filter(
                    (department) =>
                        department.id !== Number(newDepartmentId)
                )
            );

            setNewDepartmentId("");

            alert("Departman silindi.");
        } catch (error) {
            console.error(error);
            alert("Departman silinirken hata oluştu.");
        }
    };

    const updateSystem = async () => {
        if (!editingSystem) return;

        if (!editName.trim()) {
            alert("Sistem adı boş olamaz.");
            return;
        }

        if (!editDepartmentId) {
            alert("Departman seçmelisin.");
            return;
        }

        const updatedSystem = {
            id: editingSystem.id,
            name: editName.trim(),
            description: editDescription,
            departmentId: Number(editDepartmentId),
            color: editColor,
            tags: editTag
                .split(",")
                .map((tag) => tag.trim())
                .filter((tag) => tag !== "")
                .map((tag) => ({ name: tag })),
            links: [
                ...(editDevUrl.trim()
                    ? [{ environment: "Development", url: editDevUrl.trim() }]
                    : []),
                ...(editTestUrl.trim()
                    ? [{ environment: "Test", url: editTestUrl.trim() }]
                    : []),
                ...(editProdUrl.trim()
                    ? [{ environment: "Production", url: editProdUrl.trim() }]
                    : []),
            ],
        };

        try {
            const response = await fetch(
                `http://localhost:5016/systems/${editingSystem.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${adminToken}`,
                    },
                    body: JSON.stringify(updatedSystem),
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                alert(errorText || "Sistem güncellenemedi.");
                return;
            }

            const systemsResponse = await fetch(
                "http://localhost:5016/systems"
            );

            const updatedSystems = await systemsResponse.json();

            setSystems(updatedSystems);
            setShowEditForm(false);
            setEditingSystem(null);

            alert("Sistem güncellendi.");
        } catch (error) {
            console.error(error);
            alert("Güncelleme sırasında hata oluştu.");
        }
    };

    return (
        <div
            className={`min-h-screen flex transition-colors duration-300 ${darkMode
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
        >

            {/* SIDEBAR */}
            <aside
                className={`${sidebarOpen ? "w-64" : "w-20"
                    } min-h-screen border-r p-5 transition-all duration-300 ${darkMode
                        ? "bg-gray-950 border-gray-800"
                        : "bg-white border-gray-200"
                    }`}
            >

                <button
                    type="button"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className={`w-full flex items-center ${sidebarOpen ? "justify-end" : "justify-center"
                        } mb-4 text-gray-500 hover:text-gray-900`}
                    title={sidebarOpen ? "Menüyü daralt" : "Menüyü genişlet"}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-5 h-5"
                    >
                        {sidebarOpen ? (
                            <path d="M15 18l-6-6 6-6" />
                        ) : (
                            <path d="M9 18l6-6-6-6" />
                        )}
                    </svg>
                </button>

                <div className={`mb-8 ${sidebarOpen ? "block" : "hidden"}`}>

                    {/* FERRE LOGO */}
                    <div className="flex justify-center">
                        <img
                            src="/ferre-logo.png"
                            alt="Ferre"
                            className="w-36 h-auto object-contain"
                        />
                    </div>

                    {/* AYRAÇ */}
                    <div
                        className={`my-4 h-px w-full ${darkMode ? "bg-gray-800" : "bg-gray-200"
                            }`}
                    />

                    {/* SYSTEM CATALOG */}
                    <div className="text-center">
                        <p
                            className={`text-xl font-bold tracking-tight ${darkMode ? "text-white" : "text-gray-900"
                                }`}
                        >
                            System Catalog
                        </p>

                        <div className="flex items-center justify-center gap-1.5 mt-2">
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${darkMode ? "bg-blue-400" : "bg-blue-600"
                                    }`}
                            />

                            <span
                                className={`text-[11px] font-medium tracking-[0.16em] uppercase ${darkMode ? "text-gray-500" : "text-gray-400"
                                    }`}
                            >
                                Systems & Services
                            </span>

                            <span
                                className={`w-1.5 h-1.5 rounded-full ${darkMode ? "bg-blue-400" : "bg-blue-600"
                                    }`}
                            />
                        </div>
                    </div>
                </div>

                <nav className="space-y-1">

    {/* TÜM SİSTEMLER */}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedDepartment("");
                            setSelectedTag("");

                            setSelectedDepartments([]);
                            setSelectedTags([]);

                            setShowFavoritesOnly(false);
                        }}
                        className={
                            !selectedDepartment && !selectedTag && !showFavoritesOnly
                                ? darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-900/30 text-blue-300 transition-all duration-200"
                                    : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                : darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-300 hover:bg-gray-800/80 hover:text-white transition-all duration-200"
                                    : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200"
                        }
                    >
                        <div
                            className={`flex items-center ${sidebarOpen ? "justify-start gap-3" : "justify-center"
                                }`}
                        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110"
            >
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
            </svg>

                            {sidebarOpen && (
                                <span className="text-sm font-medium">
                                    Tüm Sistemler
                                </span>
                            )}
        </div>
    </button>

    {/* DEPARTMANLAR */}
    <div>
        <button
            type="button"
                            onClick={() => {
                                if (!sidebarOpen) {
                                    setSidebarOpen(true);
                                    setShowDepartmentMenu(true);
                                } else {
                                    setShowDepartmentMenu(!showDepartmentMenu);
                                }
                                
                            }}
                            className={
                                selectedDepartment
                                    ? darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-900/30 text-blue-300 transition-all duration-200"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                    : darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-300 hover:bg-gray-800/80 hover:text-white transition-all duration-200"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200"
                            }
               
        >
            <div className="flex items-center justify-between">
                                <div
                                    className={`flex items-center ${sidebarOpen ? "justify-start gap-3" : "justify-center w-full"
                                        }`}
                                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    >
                        <path d="M3 21h18" />
                        <path d="M5 21V7l7-4 7 4v14" />
                        <path d="M9 21v-6h6v6" />
                    </svg>

                    {sidebarOpen && <span>Departmanlar</span>}
                </div>

                {sidebarOpen && (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`w-4 h-4 transition-transform duration-200 ${
                            showDepartmentMenu ? "rotate-180" : ""
                        }`}
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                )}
            </div>
        </button>

        {sidebarOpen && showDepartmentMenu && (
            <div className="mt-1 ml-3 space-y-1">
                                {uniqueDepartments.map((department) => (
                                    <label
                                        key={department.id}
                                        className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm cursor-pointer transition ${darkMode
                                                ? "text-gray-300 hover:bg-gray-800"
                                                : "text-gray-600 hover:bg-blue-50"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedDepartments.includes(department.id)}
                                            onChange={() => {
                                                setSelectedDepartments((prev) =>
                                                    prev.includes(department.id)
                                                        ? prev.filter((id) => id !== department.id)
                                                        : [...prev, department.id]
                                                );

                                                setShowFavoritesOnly(false);
                                            }}
                                            className="w-4 h-4 accent-blue-600"
                                        />

                                        <span>{department.name}</span>
                                    </label>
                                ))}
            </div>
        )}
    </div>

    {/* ETİKETLER */}
    <div>
        <button
            type="button"
                            onClick={() => {
                                if (!sidebarOpen) {
                                    setSidebarOpen(true);
                                    setShowTagMenu(true);
                                } else {
                                    setShowTagMenu(!showTagMenu);
                                }

                            }}
                            className={
                                selectedTag
                                    ? darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-900/30 text-blue-300 transition-all duration-200"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                    : darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-300 hover:bg-gray-800/80 hover:text-white transition-all duration-200"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200"
                            } 
        >
            <div className="flex items-center justify-between">
                                <div
                                    className={`flex items-center ${sidebarOpen ? "justify-start gap-3" : "justify-center w-full"
                                        }`}
                                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    >
                        <path d="M20 12l-8 8-9-9V4h7z" />
                        <circle cx="7.5" cy="8.5" r="1.5" />
                    </svg>

                    {sidebarOpen && <span>Etiketler</span>}
                </div>

                {sidebarOpen && (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`w-4 h-4 transition-transform duration-200 ${
                            showTagMenu ? "rotate-180" : ""
                        }`}
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                )}
            </div>
        </button>

        {sidebarOpen && showTagMenu && (
            <div className="mt-1 ml-3 space-y-1">
                                {uniqueTags.map((tag) => (
                                    <label
                                        key={tag.id}
                                        className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm cursor-pointer transition ${darkMode
                                                ? "text-gray-300 hover:bg-gray-800"
                                                : "text-gray-600 hover:bg-blue-50"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedTags.includes(tag.id)}
                                            onChange={() => {
                                                setSelectedTags((prev) =>
                                                    prev.includes(tag.id)
                                                        ? prev.filter((id) => id !== tag.id)
                                                        : [...prev, tag.id]
                                                );

                                                setShowFavoritesOnly(false);
                                            }}
                                            className="w-4 h-4 accent-blue-600"
                                        />

                                        <span>{tag.name}</span>
                                    </label>
                                ))}
            </div>
        )}
    </div>

    {/* FAVORİLERİM */}
    <button
        type="button"
                        onClick={() => {
                            setShowFavoritesOnly(true);
                            setSelectedDepartment("");
                            setSelectedTag("");
                        }}
                        className={
                            showFavoritesOnly
                                ? darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-900/30 text-blue-300 transition-all duration-200"
                                    : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                : darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-300 hover:bg-gray-800/80 hover:text-white transition-all duration-200"
                                    : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200"
                        }
    >
                        <div
                            className={`flex items-center ${sidebarOpen ? "justify-start gap-3" : "justify-center"
                                }`}
                        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110"
            >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01z" />
            </svg>

            {sidebarOpen && (
                <span>Favorilerim ({favoriteSystemIds.length})</span>
            )}
        </div>
                    </button>               

</nav>                      
            </aside>

            <main className="flex-1 min-w-0">

                {/* ÜST NAVBAR */}
                <header
                    className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${darkMode
                            ? "bg-gray-950/95 border-gray-800"
                            : "bg-white/95 border-gray-200"
                        } backdrop-blur-xl`}
                >
                    <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">

                        {/* SOL TARAF */}
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">

                            {/* ARAMA */}
                            <div className="relative group w-full sm:w-auto">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] transition ${darkMode
                                            ? "text-gray-500 group-focus-within:text-blue-400"
                                            : "text-gray-400 group-focus-within:text-blue-600"
                                        }`}
                                >
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>

                                <input
                                    type="text"
                                    placeholder="Sistem ara..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className={`h-11 w-40 sm:w-52 lg:w-64 shrink-0 lg:focus:w-80 pl-11 pr-4 rounded-xl border text-sm outline-none transition-all duration-300 ${darkMode
                                            ? "bg-gray-900 border-gray-800 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                            : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                        }`}
                                />

                                {/* ARAMA VARSA TEMİZLE */}
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                        className={`absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-md transition ${darkMode
                                                ? "text-gray-500 hover:text-white hover:bg-gray-800"
                                                : "text-gray-400 hover:text-gray-700 hover:bg-gray-200"
                                            }`}
                                        title="Aramayı temizle"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>

                            {/* AYRAÇ */}
                            <div
                                className={`hidden sm:block h-7 w-px ${darkMode ? "bg-gray-800" : "bg-gray-200"
                                    }`}
                            />

                            {/* SIRALAMA */}
                            <div
                                className={`relative flex h-11 w-40 shrink-0 sm:w-auto sm:min-w-[180px] items-center gap-2 pl-3 pr-3 rounded-xl border transition ${darkMode
                                        ? "bg-gray-900 border-gray-800 hover:border-gray-700"
                                        : "bg-gray-50 border-gray-200 hover:border-gray-300"
                                    }`}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`w-[18px] h-[18px] shrink-0 ${darkMode ? "text-gray-500" : "text-gray-400"
                                        }`}
                                >
                                    <path d="M3 6h11" />
                                    <path d="M3 12h8" />
                                    <path d="M3 18h5" />
                                    <path d="m17 8 3-3 3 3" />
                                    <path d="M20 5v14" />
                                </svg>

                                <select
                                    value={sortOption}
                                    onChange={(e) => setSortOption(e.target.value)}
                                    className={`appearance-none bg-transparent outline-none cursor-pointer text-sm font-medium pr-7 ${darkMode ? "text-gray-200" : "text-gray-700"
                                        }`}
                                >
                                    <option value="az">İsim: A-Z</option>
                                    <option value="za">İsim: Z-A</option>
                                    <option value="department">Departmana göre</option>
                                </select>

                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute right-3 w-4 h-4 pointer-events-none ${darkMode ? "text-gray-500" : "text-gray-400"
                                        }`}
                                >
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </div>
                        </div>

                        {/* SAĞ TARAF */}
                        <div className="flex items-center gap-2 sm:gap-3 ml-auto">

                            {/* TEMA */}
                            <button
                                type="button"
                                onClick={() => {
                                    const newDarkMode = !darkMode;
                                    setDarkMode(newDarkMode);
                                    localStorage.setItem("darkMode", newDarkMode.toString());
                                }}
                                title={darkMode ? "Açık temaya geç" : "Koyu temaya geç"}
                                className={`group relative w-11 h-11 flex items-center justify-center rounded-xl border overflow-hidden transition-all duration-300 ${darkMode
                                        ? "bg-gray-900 border-gray-800 hover:border-gray-700"
                                        : "bg-white border-gray-200 hover:border-blue-200 hover:bg-blue-50/40"
                                    }`}
                            >
                                {/* HOVER HALO */}
                                <span
                                    className={`absolute inset-1 rounded-lg scale-0 group-hover:scale-100 transition-transform duration-300 ${darkMode
                                            ? "bg-blue-500/10"
                                            : "bg-amber-400/10"
                                        }`}
                                />

                                {/* GÜNEŞ */}
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute w-5 h-5 transition-all duration-500 ease-out ${darkMode
                                            ? "opacity-0 scale-50 rotate-90"
                                            : "opacity-100 scale-100 rotate-0 text-amber-500"
                                        }`}
                                >
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2" />
                                    <path d="M12 20v2" />
                                    <path d="M4.93 4.93l1.41 1.41" />
                                    <path d="M17.66 17.66l1.41 1.41" />
                                    <path d="M2 12h2" />
                                    <path d="M20 12h2" />
                                    <path d="M4.93 19.07l1.41-1.41" />
                                    <path d="M17.66 6.34l1.41-1.41" />
                                </svg>

                                {/* AY */}
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute w-5 h-5 transition-all duration-500 ease-out ${darkMode
                                            ? "opacity-100 scale-100 rotate-0 text-blue-300"
                                            : "opacity-0 scale-50 -rotate-90"
                                        }`}
                                >
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
                                </svg>
                            </button>

                            {/* AYRAÇ */}
                            <div
                                className={`hidden md:block h-7 w-px ${darkMode ? "bg-gray-800" : "bg-gray-200"
                                    }`}
                            />

                            {/* GÖRÜNÜM SEÇİMİ */}
                            <div
                                className={`flex items-center p-1 rounded-xl border ${darkMode
                                        ? "bg-gray-900 border-gray-800"
                                        : "bg-gray-50 border-gray-200"
                                    }`}
                            >
                                {/* GRID */}
                                <button
                                    type="button"
                                    onClick={() => setViewMode("grid")}
                                    title="Kart görünümü"
                                    className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${viewMode === "grid"
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : darkMode
                                                ? "text-gray-500 hover:text-white hover:bg-gray-800"
                                                : "text-gray-500 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className="w-[18px] h-[18px]"
                                    >
                                        <rect x="3" y="3" width="7" height="7" rx="1" />
                                        <rect x="14" y="3" width="7" height="7" rx="1" />
                                        <rect x="3" y="14" width="7" height="7" rx="1" />
                                        <rect x="14" y="14" width="7" height="7" rx="1" />
                                    </svg>
                                </button>

                                {/* LIST */}
                                <button
                                    type="button"
                                    onClick={() => setViewMode("list")}
                                    title="Liste görünümü"
                                    className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${viewMode === "list"
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : darkMode
                                                ? "text-gray-500 hover:text-white hover:bg-gray-800"
                                                : "text-gray-500 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className="w-[18px] h-[18px]"
                                    >
                                        <path d="M8 6h13" />
                                        <path d="M8 12h13" />
                                        <path d="M8 18h13" />
                                        <path d="M3 6h.01" />
                                        <path d="M3 12h.01" />
                                        <path d="M3 18h.01" />
                                    </svg>
                                </button>
                            </div>

                            {/* ADMIN */}
                            {adminToken ? (
                                <button
                                    type="button"
                                    onClick={adminLogout}
                                    className={`h-11 px-5 rounded-xl border text-sm font-semibold transition-all ${darkMode
                                            ? "bg-gray-900 text-gray-200 border-gray-800 hover:bg-gray-800"
                                            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                                        }`}
                                >
                                    Admin Çıkış
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setShowAdminLogin(true)}
                                    className="h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20 transition-all"
                                >
                                    Admin Girişi
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ALT MAVİ ÇİZGİ */}
                    <div className="h-[2px] bg-gradient-to-r from-blue-600 via-blue-500/30 to-transparent" />
                </header>

                <div className="p-8">

                {showDepartmentForm && (
                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] p-4">
                        <div
                            className={`w-full max-w-md rounded-2xl shadow-xl p-6 ${darkMode
                                    ? "bg-gray-800 text-white"
                                    : "bg-white text-gray-900"
                                }`}
                        >
                            <h2 className="text-2xl font-bold mb-5">
                                Departman Ekle
                            </h2>

                            <input
                                type="text"
                                placeholder="Departman adı"
                                value={newDepartmentName}
                                onChange={(e) => setNewDepartmentName(e.target.value)}
                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDepartmentForm(false);
                                        setNewDepartmentName("");
                                    }}
                                    className={`px-4 py-2 rounded-lg ${darkMode
                                            ? "bg-gray-700 text-white hover:bg-gray-600"
                                            : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                                        }`}
                                >
                                    İptal
                                </button>

                                <button
                                    type="button"
                                    onClick={addDepartment}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                                >
                                    Kaydet
                                </button>
                            </div>
                        </div>
                    </div>
                )}                    

                    
                {showAdminLogin && (
                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div
                        className={`w-full max-w-md rounded-2xl shadow-xl p-6 ${darkMode
                                ? "bg-gray-800 text-white"
                                : "bg-white text-gray-900"
                            }`}
                    >

                            <h2 className="text-2xl font-bold mb-5">
                                Admin Girişi
                            </h2>

                            <div className="grid gap-4">
                                <input
                                    type="text"
                                    placeholder="Kullanıcı adı"
                                    value={adminUsername}
                                    onChange={(e) => setAdminUsername(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                                />

                                <input
                                    type="password"
                                    placeholder="Şifre"
                                    value={adminPassword}
                                    onChange={(e) => setAdminPassword(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <label
                                className={`flex items-center gap-2 text-sm ${darkMode ? "text-gray-300" : "text-gray-600"
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={rememberAdmin}
                                    onChange={(e) => setRememberAdmin(e.target.checked)}
                                />

                                Kullanıcı adını hatırla
                            </label>

                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    onClick={() => setShowAdminLogin(false)}
                                className={`px-4 py-2 rounded-lg ${darkMode
                                        ? "bg-gray-700 text-white hover:bg-gray-600"
                                        : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                                    }`}
                                >
                                    İptal
                                </button>

                                <button
                                    onClick={adminLogin}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                                >
                                    Giriş Yap
                                </button>
                            </div>

                        </div>
                    </div>
            )}

            {adminToken && showForm && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

                    <div
                        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-7 ${darkMode
                                ? "bg-gray-800 text-white"
                                : "bg-white text-gray-900"
                            }`}
                    >

                                <div className="flex justify-between items-start gap-4 mb-7">
                                    <div>
                                        <h2 className="text-2xl font-bold tracking-tight">
                                            Yeni Sistem Ekle
                                        </h2>

                                        <p
                                            className={`text-sm mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"
                                                }`}
                                        >
                                            Sistem bilgilerini, etiketlerini ve ortam bağlantılarını tanımlayın.
                                        </p>
                                    </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                        className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl transition ${darkMode
                                                ? "text-gray-500 hover:text-white hover:bg-gray-800"
                                                : "text-gray-400 hover:text-gray-900 hover:bg-gray-100"
                                            }`}
                                title="Kapat"
                            >
                                ×
                            </button>
                        </div>

                                <div className="grid gap-5">

                            {/* Genel Bilgiler */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                                ? "bg-gray-800/50 border-gray-800"
                                                : "bg-gray-50/70 border-gray-200"
                                            }`}
                                    >
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    className="w-4 h-4"
                                                >
                                                    <circle cx="12" cy="8" r="4" />
                                                    <path d="M4 21a8 8 0 0 1 16 0" />
                                                </svg>
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold">
                                                    Genel Bilgiler
                                                </h3>
                                                <p className={`text-xs ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                                                    Sistemin temel bilgileri
                                                </p>
                                            </div>
                                        </div>

                                <div className="grid gap-3">
                                    <input
                                        type="text"
                                        placeholder="Sistem adı"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                                className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                                : "bg-white text-gray-900 border-gray-300"
                                            }`}
                                    />

                                    <textarea
                                        placeholder="Açıklama"
                                        value={newDescription}
                                        onChange={(e) => setNewDescription(e.target.value)}
                                        rows="3"
                                                className={`w-full border rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                                : "bg-white text-gray-900 border-gray-300"
                                            }`}
                                    />

                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-sm font-medium text-gray-700">
                                                Departman
                                            </label>

                                            <div className="flex gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowDepartmentForm(true)}
                                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                                >
                                                    + Departman Ekle
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={deleteDepartment}
                                                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                                                >
                                                    Departman Sil
                                                </button>
                                            </div>
                                        </div>

                                        <select
                                            value={newDepartmentId}
                                            onChange={(e) => setNewDepartmentId(e.target.value)}
                                            className={`w-full border rounded-xl px-4 py-3 ${darkMode
                                                    ? "bg-gray-900 text-white border-gray-700"
                                                    : "bg-white text-gray-900 border-gray-300"
                                                }`}
                                        >
                                            <option value="">Departman seç</option>

                                            {uniqueDepartments.map((department) => (
                                                <option key={department.id} value={department.id}>
                                                    {department.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                                    {/* Etiket */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                                ? "bg-gray-800/50 border-gray-800"
                                                : "bg-gray-50/70 border-gray-200"
                                            }`}
                                    >
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    className="w-4 h-4"
                                                >
                                                    <path d="M20 12l-8 8-9-9V4h7z" />
                                                    <circle cx="7.5" cy="8.5" r="1.5" />
                                                </svg>
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold">
                                                    Etiketler
                                                </h3>

                                                <p
                                                    className={`text-xs ${darkMode ? "text-gray-500" : "text-gray-400"
                                                        }`}
                                                >
                                                    Sistemi tanımlayan etiketleri ekleyin
                                                </p>
                                            </div>
                                        </div>

                                        <input
                                            type="text"
                                            placeholder="Örn: API, Rapor, Veritabanı"
                                            value={newTag}
                                            onChange={(e) => setNewTag(e.target.value)}
                                            className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 ${darkMode
                                                    ? "bg-gray-900 text-white border-gray-700 placeholder-gray-500"
                                                    : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                }`}
                                        />

                                        <p
                                            className={`text-xs mt-2 ${darkMode ? "text-gray-500" : "text-gray-400"
                                                }`}
                                        >
                                            Birden fazla etiketi virgülle ayırabilirsiniz.
                                        </p>
                                    </div>

                                    {/* Ortam Bağlantıları */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                                ? "bg-gray-800/50 border-gray-800"
                                                : "bg-gray-50/70 border-gray-200"
                                            }`}
                                    >
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    className="w-4 h-4"
                                                >
                                                    <path d="M10 13a5 5 0 0 0 7.07 0l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15" />
                                                    <path d="M14 11a5 5 0 0 0-7.07 0l-2 2A5 5 0 0 0 12 20.07l1.15-1.15" />
                                                </svg>
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold">
                                                    Ortam Bağlantıları
                                                </h3>

                                                <p
                                                    className={`text-xs ${darkMode ? "text-gray-500" : "text-gray-400"
                                                        }`}
                                                >
                                                    Geliştirme, test ve canlı ortam adreslerini tanımlayın
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-4">

                                            {/* DEVELOPMENT */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-blue-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-gray-300" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Development
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    placeholder="https://dev.example.com"
                                                    value={devUrl}
                                                    onChange={(e) => setDevUrl(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                            ? "bg-gray-900 text-white border-gray-700 placeholder-gray-500"
                                                            : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            {/* TEST */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-amber-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-gray-300" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Test
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    placeholder="https://test.example.com"
                                                    value={testUrl}
                                                    onChange={(e) => setTestUrl(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 ${darkMode
                                                            ? "bg-gray-900 text-white border-gray-700 placeholder-gray-500"
                                                            : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            {/* PRODUCTION */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-gray-300" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Production
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    placeholder="https://example.com"
                                                    value={prodUrl}
                                                    onChange={(e) => setProdUrl(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 ${darkMode
                                                            ? "bg-gray-900 text-white border-gray-700 placeholder-gray-500"
                                                            : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                        </div>
                                    </div>

                                    {/* Kart Rengi */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                                ? "bg-gray-800/50 border-gray-800"
                                                : "bg-gray-50/70 border-gray-200"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-4 mb-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        className="w-4 h-4"
                                                    >
                                                        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                                                        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                                                        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                                                        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                                                        <path d="M12 2a10 10 0 1 0 0 20h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h2a8 8 0 0 0 0-16Z" />
                                                    </svg>
                                                </div>

                                                <div>
                                                    <h3 className="text-sm font-bold">
                                                        Kart Rengi
                                                    </h3>

                                                    <p
                                                        className={`text-xs ${darkMode ? "text-gray-500" : "text-gray-400"
                                                            }`}
                                                    >
                                                        Sistemi ayırt etmek için bir vurgu rengi seçin
                                                    </p>
                                                </div>
                                            </div>

                                            <div
                                                className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${darkMode
                                                        ? "bg-gray-900 border-gray-700 text-gray-300"
                                                        : "bg-white border-gray-200 text-gray-600"
                                                    }`}
                                            >
                                                <span
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: newColor }}
                                                />

                                                <span className="text-xs font-semibold">
                                                    {newColor === "Blue"
    ? "Mavi"
    : newColor === "Green"
        ? "Yeşil"
        : newColor === "Purple"
            ? "Mor"
            : newColor === "Red"
                ? "Kırmızı"
                : newColor === "Orange"
                    ? "Turuncu"
                    : newColor === "Pink"
                        ? "Pembe"
                        : newColor === "Cyan"
                            ? "Camgöbeği"
                            : newColor === "Indigo"
                                ? "İndigo"
                                :newColor === "Teal"
                                        ? "Turkuaz"
                                            : newColor === "#64748b"
                                                ? "Gri"
                                                : "Gri"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Blue")}
                                                title="Mavi"
                                                className={`relative w-11 h-11 rounded-xl bg-blue-500 transition-all duration-200 hover:scale-105 ${newColor === "Blue"
                                                        ? "ring-4 ring-blue-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Blue" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Green")}
                                                title="Yeşil"
                                                className={`relative w-11 h-11 rounded-xl bg-green-500 transition-all duration-200 hover:scale-105 ${newColor === "Green"
                                                        ? "ring-4 ring-green-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Green" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Purple")}
                                                title="Mor"
                                                className={`relative w-11 h-11 rounded-xl bg-purple-500 transition-all duration-200 hover:scale-105 ${newColor === "Purple"
                                                        ? "ring-4 ring-purple-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Purple" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Red")}
                                                title="Kırmızı"
                                                className={`relative w-11 h-11 rounded-xl bg-red-500 transition-all duration-200 hover:scale-105 ${newColor === "Red"
                                                        ? "ring-4 ring-red-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Red" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Orange")}
                                                title="Turuncu"
                                                className={`relative w-11 h-11 rounded-xl bg-orange-500 transition-all duration-200 hover:scale-105 ${newColor === "Orange"
                                                        ? "ring-4 ring-orange-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Orange" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Pink")}
                                                title="Pembe"
                                                className={`relative w-11 h-11 rounded-xl bg-pink-500 transition-all duration-200 hover:scale-105 ${newColor === "Pink"
                                                        ? "ring-4 ring-pink-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Pink" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Cyan")}
                                                title="Camgöbeği"
                                                className={`relative w-11 h-11 rounded-xl bg-cyan-500 transition-all duration-200 hover:scale-105 ${newColor === "Cyan"
                                                        ? "ring-4 ring-cyan-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Cyan" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Indigo")}
                                                title="İndigo"
                                                className={`relative w-11 h-11 rounded-xl bg-indigo-500 transition-all duration-200 hover:scale-105 ${newColor === "Indigo"
                                                        ? "ring-4 ring-indigo-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Indigo" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("Teal")}
                                                title="Turkuaz"
                                                className={`relative w-11 h-11 rounded-xl bg-teal-500 transition-all duration-200 hover:scale-105 ${newColor === "Teal"
                                                        ? "ring-4 ring-teal-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "Teal" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setNewColor("#64748b")}
                                                title="Gri"
                                                className={`relative w-11 h-11 rounded-xl bg-slate-500 transition-all duration-200 hover:scale-105 ${newColor === "#64748b"
                                                        ? "ring-4 ring-slate-500/20 scale-105"
                                                        : "opacity-70 hover:opacity-100"
                                                    }`}
                                            >
                                                {newColor === "#64748b" && (
                                                    <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>

                                        </div>
                                    </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className={`px-4 py-2 rounded-lg ${darkMode
                                        ? "bg-gray-700 text-white hover:bg-gray-600"
                                        : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                                    }`}
                            >
                                İptal
                            </button>

                            <button
                                type="button"
                                onClick={saveSystem}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Kaydet
                            </button>
                        </div>
                        
                    </div>
                </div>
            )}

            {selectedSystem && (
                        <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center z-[80] p-4">
                    <div
                                className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border ${darkMode
                                        ? "bg-gray-900 text-white border-gray-800"
                                        : "bg-white text-gray-900 border-gray-200"
                                    }`}
                            >

                                <div
                                    className="h-1.5 w-full"
                                    style={{
                                        backgroundColor: selectedSystem.color || "#3b82f6",
                                    }}
                                />

                                <div className="p-7">

                                    <div className="flex justify-between items-start gap-5 mb-7">

                            <div>
                                <h2
                                                className={`text-2xl sm:text-[28px] font-bold tracking-tight leading-tight ${darkMode ? "text-gray-100" : "text-gray-900"
                                        }`}
                                >
                                    {selectedSystem.name}
                                </h2>

                                <p
                                                className={`text-sm mt-2 font-medium ${darkMode ? "text-gray-300" : "text-gray-500"
                                        }`}
                                >
                                    {selectedSystem.department?.name || "Departman yok"}
                                </p>
                            </div>

                                <div className="flex items-center gap-2 w-fit">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFavorite(selectedSystem.id);
                                                }}
                                                className={`w-10 h-10 flex items-center justify-center rounded-xl text-2xl transition-all ${favoriteSystemIds.includes(selectedSystem.id)
                                                        ? darkMode
                                                            ? "bg-yellow-400/10 text-yellow-400"
                                                            : "bg-yellow-50 text-yellow-500"
                                                        : darkMode
                                                            ? "text-gray-600 hover:text-yellow-400 hover:bg-gray-800"
                                                            : "text-gray-300 hover:text-yellow-500 hover:bg-gray-100"
                                                    }`}
                                                title={
                                                    favoriteSystemIds.includes(selectedSystem.id)
                                                        ? "Favoriden çıkar"
                                                        : "Favoriye ekle"
                                                }
                                            >
                                                ★
                                            </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedSystem(null)}
                                            className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl transition-all ${darkMode
                                            ? "text-gray-400 hover:text-white"
                                            : "text-gray-500 hover:text-black"
                                        }`}
                                    title="Kapat"
                                >
                                    ×
                                </button>
                            </div>
                        </div>

                                    <div
                                        className={`rounded-2xl p-4 mb-6 border ${darkMode
                                                ? "bg-gray-800/60 border-gray-800"
                                                : "bg-gray-50 border-gray-200"
                                            }`}
                                    >
                                        <p
                                            className={`text-[11px] font-bold tracking-wider uppercase mb-2 ${darkMode ? "text-gray-500" : "text-gray-400"
                                                }`}
                                        >
                                            Açıklama
                                        </p>

                                        <p
                                            className={`text-sm leading-6 ${darkMode ? "text-gray-300" : "text-gray-600"
                                                }`}
                                        >
                                            {selectedSystem.description?.trim()
                                                ? selectedSystem.description
                                                : "Açıklama girilmemiş."}
                                        </p>
                                    </div>

                                    <p
                                        className={`text-[11px] font-bold tracking-wider uppercase mb-3 ${darkMode ? "text-gray-500" : "text-gray-400"
                                            }`}
                                    >
                                    </p>

                                        {selectedSystem.tags?.length > 0 && (
                                            <div className="mb-6">
                                                <p
                                                    className={`text-[11px] font-bold tracking-wider uppercase mb-3 ${darkMode ? "text-gray-500" : "text-gray-400"
                                                        }`}
                                                >
                                                    Etiketler
                                                </p>

                                                <div className="flex flex-wrap gap-2">
                                                    {selectedSystem.tags.map((tag) => (
                                                        <span
                                                            key={tag.id}
                                                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${darkMode
                                                                    ? "bg-gray-800 border-gray-700 text-gray-300"
                                                                    : "bg-gray-50 border-gray-200 text-gray-600"
                                                                }`}
                                                        >
                                                            {tag.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                    )}

                                    <p
                                        className={`text-[11px] font-bold tracking-wider uppercase mb-3 ${darkMode ? "text-gray-500" : "text-gray-400"
                                            }`}
                                    >
                                        Bağlantılar
                                    </p>

                        <div className="grid gap-3">
                                    {selectedSystem.links
                                        ?.filter(
                                            (link) =>
                                                adminToken ||
                                                link.environment === "Production"
                                        )
                                        .map((link) => (
                                <div
                                    key={link.id}
                                                className={`flex flex-col gap-2 ${adminToken ? "sm:flex-row sm:items-center" : ""
                                                    }`}
                                >
                                                {adminToken && (
                                                    <span
                                                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold min-w-28 text-center ${darkMode
                                                                ? link.environment === "Development"
                                                                    ? "bg-blue-900/40 text-blue-200"
                                                                    : link.environment === "Test"
                                                                        ? "bg-amber-900/40 text-amber-200"
                                                                        : "bg-green-900/40 text-green-200"
                                                                : link.environment === "Development"
                                                                    ? "bg-blue-100 text-blue-700"
                                                                    : link.environment === "Test"
                                                                        ? "bg-amber-100 text-amber-700"
                                                                        : "bg-green-100 text-green-700"
                                                            }`}
                                                    >
                                                        {link.environment}
                                                    </span>
                                                )}

                                                <div
                                                    className={`flex flex-1 items-center border rounded-xl overflow-hidden transition-all ${darkMode
                                                            ? "bg-gray-950/70 border-gray-800 hover:border-gray-700"
                                                            : "bg-gray-50 border-gray-200 hover:border-blue-200 hover:bg-white"
                                                        }`}
                                                >
                                        <span
                                                        className={`flex-1 min-w-0 px-4 py-3 text-sm truncate font-medium
                                                            transition-colors duration-200
                                                            ${darkMode
                                                                ? "text-gray-300 group-hover/url:text-gray-100"
                                                                : "text-gray-600 group-hover/url:text-gray-900"
                                                            }
                                                        `}
                                        >
                                            {link.url}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() => copyLink(link.url)}
                                                        className={`px-3 py-2 border-l transition ${darkMode
                                                                ? "border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white"
                                                                : "border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                                                            }`}
                                                        title="Linki kopyala"
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            className="w-4 h-4"
                                                        >
                                                            <rect x="9" y="9" width="11" height="11" rx="2" />
                                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                                        </svg>
                                                    </button>

                                        <button
                                            type="button"
                                            onClick={() => openLink(link.url)}
                                                    className="h-11 px-5 bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                                        >
                                            Aç
                                        </button>
                                    </div>
                                </div>
                                        ))}
                                </div>
                        </div>
                    </div>
                </div>
            )}
            

            <div className="max-w-5xl mx-auto mb-8">            

                
            </div>

            {sortedSystems.length === 0 ? (
                <p className="text-center text-gray-500">
                    {showFavoritesOnly
                        ? "Henüz favori sistemin yok."
                        : "Sistem bulunamadı."}
                </p>
            ) : (
                    <div
                        className={
                            viewMode === "grid"
                                ? "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                                : "flex flex-col gap-4"
                        }
                    >
                        {sortedSystems.map((system) => (
                        <div
                        key={system.id}
                                onClick={() => setSelectedSystem(system)}

                                className={`group relative overflow-hidden border rounded-2xl
                                    transition-all duration-300 cursor-pointer
                                    hover:-translate-y-1.5 hover:shadow-2xl
                                    ${darkMode
                                        ? "bg-gradient-to-br from-gray-900 to-gray-900/90 border-gray-800 hover:border-gray-700 shadow-lg shadow-black/20"
                                        : "bg-gradient-to-br from-white to-gray-50/60 border-gray-200/80 hover:border-blue-200 shadow-md shadow-gray-200/50"
                                    }
                                        ${viewMode === "list"
                                        ? "flex flex-col xl:flex-row xl:items-center gap-4 p-5"
                                        : "h-full flex flex-col p-6"
                                    }`}
                            >

                                {/* KART ÜST RENK ÇİZGİSİ */}
                                <div
                                    className="absolute top-0 left-0 right-0 h-1.5 transition-all duration-300 group-hover:h-2"
                                    style={{
                                        backgroundColor:
                                            system.color === "Slate"
                                                ? "#64748b"
                                                : system.color || "#3b82f6",
                                    }}
                                />

                                <div
                                    className="absolute -top-16 -right-16 w-36 h-36 rounded-full opacity-[0.07] blur-2xl pointer-events-none transition-all duration-500 group-hover:opacity-[0.12]"
                                    style={{
                                        backgroundColor:
                                            system.color === "Slate"
                                                ? "#64748b"
                                                : system.color || "#3b82f6",
                                    }}
                                />

                                <div
                                    className={
                                        viewMode === "list"
                                            ? "w-full xl:w-72 xl:shrink-0"
                                            : ""
                                    }
                                >
                                {viewMode === "grid" && (
                                    <div
                                        className={`absolute bottom-4 right-4 opacity-0 translate-x-1
                                            group-hover:opacity-100 group-hover:translate-x-0
                                            transition-all duration-300 pointer-events-none
                                            ${darkMode ? "text-gray-600" : "text-gray-300"}
                                        `}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            className="w-4 h-4"
                                        >
                                            <path d="M9 18l6-6-6-6" />
                                            </svg>
                                        </div>
                                    )}

                            {/* ÜST KISIM */}
                                <div className="flex items-start justify-between gap-4 mb-5 pt-1">
                                <div>
                                            <h2
                                                className={`text-[20px] font-bold tracking-tight leading-tight transition-all duration-300 ${darkMode
                                                        ? "text-white group-hover:text-blue-300"
                                                        : "text-gray-900 group-hover:text-blue-700"
                                                    }`}
                                            >
                                        {system.name}
                                    </h2>

                                            <div className="mt-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${darkMode ? "text-gray-400" : "text-gray-500"
                                                        }`}
                                                >
                                                    <span
                                                        className="w-1.5 h-1.5 rounded-full"
                                                        style={{
                                                            backgroundColor: system.color || "#3b82f6",
                                                        }}
                                                    />

                                                    {system.department?.name || "Departman yok"}
                                                </span>
                                            </div>
                                </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFavorite(system.id);
                                                }}
                                                className={`relative w-9 h-9 flex items-center justify-center rounded-xl
                                                    transition-all duration-300
                                                    ${
                                                         favoriteSystemIds.includes(system.id)
                                                            ? darkMode
                                                                 ? "bg-yellow-400/10 text-yellow-400 shadow-sm shadow-yellow-400/10"
                                                                : "bg-yellow-50 text-yellow-500 border border-yellow-200 shadow-sm"
                                                            : darkMode
                                                                ? "text-gray-600 hover:text-yellow-400 hover:bg-gray-800"
                                                                : "text-gray-300 hover:text-yellow-500 hover:bg-gray-100"
                                                    }
                                                    hover:scale-110 active:scale-95
                                                `}
                                                title={
                                                    favoriteSystemIds.includes(system.id)
                                                        ? "Favoriden çıkar"
                                                        : "Favoriye ekle"
                                                }
                                            >
                                                <span
                                                    className={`transition-all duration-300 ${favoriteSystemIds.includes(system.id)
                                                            ? "scale-110 rotate-6"
                                                            : "scale-100 rotate-0"
                                                        }`}
                                                >
                                                    ★
                                                </span>
                                            </button>
                    
                                        </div>
                            </div>                     

                            {/* ETİKETLER */}
                            {system.tags?.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-5">
                                    {system.tags.map((tag) => (
                                        <span
                                            key={tag.id}
                                            className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-[11px] font-semibold tracking-wide transition-all ${darkMode
                                                    ? "bg-gray-800/70 border-gray-700 text-gray-300 hover:bg-gray-800 hover:border-gray-600"
                                                    : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700"
                                                }`}
                                        >
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                                </div>
                                {/* URL'LER */}
                                {viewMode === "list" ? (
                                    <div className="flex flex-1 items-center gap-2 min-w-0">
                                        {system.links
                                            ?.filter(
                                                (link) =>
                                                    adminToken ||
                                                    link.environment === "Production"
                                            )
                                            .map((link) => (
                                                <div
                                                    key={link.id}
                                                    className={`flex items-center min-w-0 max-w-md rounded-lg border overflow-hidden ${darkMode
                                                            ? "bg-gray-900 border-gray-700"
                                                            : "bg-gray-50 border-gray-200"
                                                        }`}
                                                >
                                                    {adminToken && (
                                                        <span
                                                            className={`px-2.5 py-2 text-xs font-semibold shrink-0 ${link.environment === "Development"
                                                                    ? darkMode
                                                                        ? "text-blue-300"
                                                                        : "text-blue-700"
                                                                    : link.environment === "Test"
                                                                        ? darkMode
                                                                            ? "text-amber-300"
                                                                            : "text-amber-700"
                                                                        : darkMode
                                                                            ? "text-green-300"
                                                                            : "text-green-700"
                                                                }`}
                                                        >
                                                            {link.environment}
                                                        </span>
                                                    )}

                                                    <span
                                                        className={`px-3 py-2 text-xs truncate min-w-0 ${darkMode ? "text-gray-300" : "text-gray-600"
                                                            }`}
                                                        title={link.url}
                                                    >
                                                        {link.url}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            copyLink(link.url);
                                                        }}
                                                        className={`px-2.5 py-2 border-l shrink-0 ${darkMode
                                                                ? "border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white"
                                                                : "border-gray-200 text-gray-500 hover:bg-gray-100"
                                                            }`}
                                                        title="Linki kopyala"
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            className="w-4 h-4"
                                                        >
                                                            <rect x="9" y="9" width="11" height="11" rx="2" />
                                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                                        </svg>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            openLink(link.url);
                                                        }}
                                                        className="px-3 py-2 bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 shrink-0"
                                                    >
                                                        Aç
                                                    </button>
                                                </div>
                                        ))}
                                    </div>
                                ) : (
                                        <div
                                            className={`space-y-3 flex-1 pt-4 border-t ${darkMode ? "border-gray-800" : "border-gray-100"
                                                }`}
                                        >
                                            {system.links
                                                ?.filter(
                                                    (link) =>
                                                        adminToken ||
                                                        link.environment === "Production"
                                                )
                                                .map((link) => (
                                                    <div key={link.id} className="space-y-2">
                                                        {adminToken && (
                                                            <span
                                                                className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold mb-1 ${darkMode
                                                                        ? link.environment === "Development"
                                                                            ? "bg-blue-900/40 text-blue-200"
                                                                            : link.environment === "Test"
                                                                                ? "bg-amber-900/40 text-amber-200"
                                                                                : "bg-green-900/40 text-green-200"
                                                                        : link.environment === "Development"
                                                                            ? "bg-blue-100 text-blue-700"
                                                                            : link.environment === "Test"
                                                                                ? "bg-amber-100 text-amber-700"
                                                                                : "bg-green-100 text-green-700"
                                                                    }`}
                                                            >
                                                                {link.environment}
                                                            </span>
                                                        )}

                                                <div
                                                            className={`group/url flex items-center border rounded-xl overflow-hidden
                                                                transition-all duration-300
                                                                ${darkMode
                                                                    ? "bg-gray-950/50 border-gray-800 hover:border-blue-500/50 hover:bg-gray-950"
                                                                    : "bg-gray-50/70 border-gray-200 hover:bg-white hover:border-blue-300"
                                                                }
                                                                hover:shadow-lg hover:shadow-blue-500/5
                                                            `}
                                                >
                                                    <span
                                                                className={`flex-1 min-w-0 px-4 py-3 text-sm truncate font-medium
                                                                    transition-colors duration-200
                                                                    ${darkMode
                                                                        ? "text-gray-300 group-hover/url:text-gray-100"
                                                                        : "text-gray-600 group-hover/url:text-gray-900"
                                                                    }
                                                               `}
                                                    >
                                                        {link.url}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            copyLink(link.url);
                                                        }}
                                                                className={`h-11 px-3.5 flex items-center justify-center border-l transition-all ${darkMode
                                                                ? "border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
                                                                : "border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                                                            }`}
                                                        title="Linki kopyala"
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            className="w-4 h-4"
                                                        >
                                                            <rect x="9" y="9" width="13" height="13" rx="2" />
                                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                                        </svg>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            openLink(link.url);
                                                        }}
                                                                className="h-11 px-5 bg-blue-600 text-white text-sm font-semibold
                                                                hover:bg-blue-700 active:bg-blue-800 transition-all duration-200
                                                                shrink-0 hover:px-6"
                                                    >
                                                        Aç
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                            {/* ADMIN BUTONLARI */}
                                {adminToken && (
                                    <div
                                        className={`flex gap-2 ${viewMode === "list"
                                                ? `justify-end items-center pt-3 border-t ${darkMode ? "border-gray-800" : "border-gray-100"
                                                }`
                                                : `justify-end pt-4 border-t mt-auto ${darkMode ? "border-gray-800" : "border-gray-100"
                                                }`
                                            }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                editSystem(system);
                                            }}
                                            className={`h-9 px-3.5 flex items-center gap-2 rounded-lg border text-xs font-semibold transition-all duration-200 ${darkMode
                                                    ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-amber-500/10 hover:border-amber-500/30 hover:text-amber-300"
                                                    : "bg-white border-gray-200 text-gray-600 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-700"
                                                }`}
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                className="w-4 h-4"
                                            >
                                                <path d="M12 20h9" />
                                                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                            </svg>

                                            Düzenle
                                        </button>

                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteSystem(system.id);
                                            }}
                                            className={`h-9 px-3.5 flex items-center gap-2 rounded-lg border text-xs font-semibold transition-all duration-200 ${darkMode
                                                    ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-300"
                                                    : "bg-white border-gray-200 text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                                                }`}
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                className="w-4 h-4"
                                            >
                                                <path d="M3 6h18" />
                                                <path d="M8 6V4h8v2" />
                                                <path d="M19 6l-1 14H6L5 6" />
                                                <path d="M10 11v5" />
                                                <path d="M14 11v5" />
                                            </svg>

                                            Sil
                                        </button>
                                </div>
                            )}
                        </div>
                        ))}
                </div>
            )}
            
            {adminToken && !showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="fixed bottom-6 right-6 bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg"
                >
                    + Yeni Sistem
                </button>
            )}
            {showEditForm && editingSystem && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[90] p-4">
                    <div
                                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${darkMode
                                        ? "bg-gray-900 text-white border-gray-800"
                                        : "bg-white text-gray-900 border-gray-200"
                                    }`}
                            >
                                <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400" />

                                <div className="p-7">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-2xl font-bold">
                                Sistemi Düzenle
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowEditForm(false)}
                                className="text-2xl text-gray-500 hover:text-black"
                            >
                                ×
                            </button>
                        </div>

                        <div className="grid gap-4">
                            <input
                                type="text"
                                placeholder="Sistem adı"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className={`border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <textarea
                                placeholder="Açıklama"
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                                rows="3"
                                className={`border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <select
                                value={editDepartmentId}
                                onChange={(e) => setEditDepartmentId(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            >
                                <option value="">Departman seç</option>

                                {uniqueDepartments.map((department) => (
                                    <option key={department.id} value={department.id}>
                                        {department.name}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="text"
                                placeholder="Etiketler"
                                value={editTag}
                                onChange={(e) => setEditTag(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <input
                                type="url"
                                placeholder="Development URL"
                                value={editDevUrl}
                                onChange={(e) => setEditDevUrl(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <input
                                type="url"
                                placeholder="Test URL"
                                value={editTestUrl}
                                onChange={(e) => setEditTestUrl(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />

                            <input
                                type="url"
                                placeholder="Production URL"
                                value={editProdUrl}
                                onChange={(e) => setEditProdUrl(e.target.value)}
                                className={`border rounded-xl px-4 py-3 ${darkMode
                                        ? "bg-gray-900 text-white border-gray-700 placeholder-gray-400"
                                        : "bg-white text-gray-900 border-gray-300"
                                    }`}
                            />
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowEditForm(false)}
                                className={`px-4 py-2 rounded-lg ${darkMode
                                        ? "bg-gray-700 text-white hover:bg-gray-600"
                                        : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                                    }`}
                            >
                                İptal
                            </button>

                            <button
                                type="button"
                                onClick={updateSystem}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Güncelle
                            </button>
                        </div>
                            </div>
                    </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;