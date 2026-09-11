import { useEffect, useState, useRef } from "react";

const API_BASE_URL =
    window.location.hostname === "localhost"
        ? "http://localhost:5016"
        : `http://${window.location.hostname}:5016`;

function EnvIcon({ environment, className = "w-3.5 h-3.5" }) {
    if (environment === "Development") {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                <path d="m8 9-4 3 4 3" />
                <path d="m16 9 4 3-4 3" />
                <path d="m13 5-2 14" />
            </svg>
        );
    }

    if (environment === "Test") {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                <path d="M9 3h6" />
                <path d="M10 3v6.5L5.5 18a1.8 1.8 0 0 0 1.6 2.6h9.8a1.8 1.8 0 0 0 1.6-2.6L14 9.5V3" />
                <path d="M7.5 15h9" />
            </svg>
        );
    }

    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
            <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
            <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
    );
}

function highlightMatch(text, query) {
    if (!query || !text) return text;

    const index = text.toLowerCase().indexOf(query.toLowerCase());
    if (index === -1) return text;

    return (
        <>
            {text.slice(0, index)}
            <mark className="bg-amber-300/70 text-slate-900 rounded px-0.5">
                {text.slice(index, index + query.length)}
            </mark>
            {text.slice(index + query.length)}
        </>
    );
}
function App() {
    const isAdminPage = window.location.pathname.startsWith("/admin");
    const [systems, setSystems] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [tags, setTags] = useState([]);

    const refreshTags = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/tags`);

            if (!response.ok) {
                console.error("Etiketler yenilenemedi:", response.status);
                return;
            }

            const updatedTags = await response.json();

            setTags(updatedTags);
        } catch (error) {
            console.error("Etiketler yenilenemedi:", error);
        }
    };

    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const searchInputRef = useRef(null);
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [selectedTag, setSelectedTag] = useState("");
    const [selectedDepartments, setSelectedDepartments] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(
        () => typeof window !== "undefined" && window.innerWidth >= 1024
    );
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
    const [newDepartmentIds, setNewDepartmentIds] = useState([]);

    const [departmentSearch, setDepartmentSearch] = useState("");
    const [showDepartmentOptions, setShowDepartmentOptions] = useState(false);
    const departmentDropdownRef = useRef(null);

    const [newTagIds, setNewTagIds] = useState([]);
    const [tagSearch, setTagSearch] = useState("");
    const [showTagSelectOptions, setShowTagSelectOptions] = useState(false);
    const tagDropdownRef = useRef(null);
    const [newTagName, setNewTagName] = useState("");

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                departmentDropdownRef.current &&
                !departmentDropdownRef.current.contains(event.target)
            ) {
                setShowDepartmentOptions(false);
            }

            if (
                tagDropdownRef.current &&
                !tagDropdownRef.current.contains(event.target)
            ) {
                setShowTagSelectOptions(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const [newColor, setNewColor] = useState("Blue");
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [tempColor, setTempColor] = useState("#3b82f6");
    const [tempColorInput, setTempColorInput] = useState("#3B82F6");
    const [colorPickerTarget, setColorPickerTarget] = useState("new");
    const [viewMode, setViewMode] = useState("grid");

    const [devUrl, setDevUrl] = useState("");
    const [testUrl, setTestUrl] = useState("");
    const [prodUrl, setProdUrl] = useState("");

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
    const isAdminMode = isAdminPage && Boolean(adminToken);

    const [newDepartmentName, setNewDepartmentName] = useState("");

    const [showEditForm, setShowEditForm] = useState(false);
    const [editingSystem, setEditingSystem] = useState(null);
    const [openAdminMenuId, setOpenAdminMenuId] = useState(null);
    useEffect(() => {
        const closeAdminMenu = () => {
            setOpenAdminMenuId(null);
        };

        document.addEventListener("click", closeAdminMenu);

        return () => {
            document.removeEventListener("click", closeAdminMenu);
        };
    }, []);

    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editDepartmentIds, setEditDepartmentIds] = useState([]);
    const [editColor, setEditColor] = useState("Blue");
    const [editTagIds, setEditTagIds] = useState([]);


    const [editDevUrl, setEditDevUrl] = useState("");
    const [editTestUrl, setEditTestUrl] = useState("");
    const [editProdUrl, setEditProdUrl] = useState("");

    const [selectedSystem, setSelectedSystem] = useState(null);
    const [darkMode, setDarkMode] = useState(
        localStorage.getItem("darkMode") === "true"
    );

    const [showPassword, setShowPassword] = useState(false);

    const [showLinkConfirm, setShowLinkConfirm] = useState(false);
    const [pendingUrl, setPendingUrl] = useState("");
    const [savingSystem, setSavingSystem] = useState(false);
    const [updatingSystem, setUpdatingSystem] = useState(false);

    const [showDepartmentManager, setShowDepartmentManager] = useState(false);
    const [departmentManagerSearch, setDepartmentManagerSearch] = useState("");
    const [showTagManager, setShowTagManager] = useState(false);
    const [tagManagerSearch, setTagManagerSearch] = useState("");
    const [showTagOptions, setShowTagOptions] = useState(false);

    useEffect(() => {
        Promise.all([
            fetch(`${API_BASE_URL}/systems`).then((res) => res.json()),
            fetch(`${API_BASE_URL}/departments`).then((res) => res.json()),
            fetch(`${API_BASE_URL}/tags`).then((res) => res.json()),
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

    const departmentUsageCounts = systems.reduce((counts, system) => {
        system.departments?.forEach((department) => {
            counts[department.id] = (counts[department.id] || 0) + 1;
        });

        return counts;
    }, {});

    const filteredManagerDepartments = uniqueDepartments
        .filter((department) =>
            department.name
                .toLowerCase()
                .includes(departmentManagerSearch.toLowerCase())
        )
        .sort((a, b) => {
            const aUsed = (departmentUsageCounts[a.id] || 0) > 0;
            const bUsed = (departmentUsageCounts[b.id] || 0) > 0;

            if (aUsed !== bUsed) return aUsed ? 1 : -1;

            return a.name.localeCompare(b.name, "tr");
        });

    const uniqueTags = tags.filter(
        (tag, index, self) =>
            index === self.findIndex(
                (t) => t.name.toLowerCase() === tag.name.toLowerCase()
            )
    );

    

        
    

    const tagUsageCounts = systems.reduce((counts, system) => {
        system.tags?.forEach((tag) => {
            counts[tag.id] = (counts[tag.id] || 0) + 1;
        });
        return counts;
    }, {});

    const filteredManagerTags = uniqueTags
        .filter((tag) =>
            tag.name.toLowerCase().includes(tagManagerSearch.toLowerCase())
        )
        .sort((a, b) => {
            const aUsed = (tagUsageCounts[a.id] || 0) > 0;
            const bUsed = (tagUsageCounts[b.id] || 0) > 0;
            if (aUsed !== bUsed) return aUsed ? 1 : -1;
            return a.name.localeCompare(b.name, "tr");
        });

    const isFavorite = (systemId) =>
        favoriteSystemIds.some((favoriteId) =>
            Number(favoriteId) === Number(systemId)
        );

    const favoriteSystemsCount = systems.filter((system) =>
        isFavorite(system.id)
    ).length;

    const toggleFavorite = (systemId) => {
        const normalizedSystemId = Number(systemId);
        const updatedFavorites = isFavorite(normalizedSystemId)
            ? favoriteSystemIds.filter(
                (id) => Number(id) !== normalizedSystemId
            )
            : [...favoriteSystemIds, normalizedSystemId];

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
            system.departments?.some((department) =>
                department.name?.toLowerCase().includes(searchText)
            ) ||
            system.tags?.some((tag) =>
                tag.name?.toLowerCase().includes(searchText)
            );

        const matchesDepartment =
            selectedDepartment === "" ||
            system.departments?.some(
                (department) =>
                    department.id === Number(selectedDepartment)
            );

        const matchesTag =
            selectedTag === "" ||
            system.tags?.some((tag) => tag.id === Number(selectedTag));

        const matchesSidebarDepartments =
            selectedDepartments.length === 0 ||
            system.departments?.some((department) =>
                selectedDepartments.includes(department.id)
            );

        const matchesSidebarTags =
            selectedTags.length === 0 ||
            system.tags?.some((tag) => selectedTags.includes(tag.id));

        const matchesFavorite =
            !showFavoritesOnly ||
            isFavorite(system.id);

        return (
            matchesSearch &&
            matchesDepartment &&
            matchesTag &&
            matchesSidebarDepartments &&
            matchesSidebarTags &&
            matchesFavorite
        );
    });

    const [appAlert, setAppAlert] = useState({
        open: false,
        type: "info",
        title: "",
        message: "",
    });

    const [appConfirm, setAppConfirm] = useState({
        open: false,
        title: "",
        message: "",
        onConfirm: null,
    });
    const showAlert = (message, type = "info", title = "") => {
        setAppAlert({
            open: true,
            type,
            title,
            message,
        });
    };

    const showConfirm = (title, message, onConfirm) => {
        setAppConfirm({
            open: true,
            title,
            message,
            onConfirm,
        });
    };

    const colorToHex = (color) => {
        if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;

        return {
            Blue: "#3b82f6",
            Green: "#22c55e",
            Purple: "#a855f7",
            Red: "#ef4444",
            Orange: "#f97316",
        }[color] || "#64748b";
    };

    const openColorPicker = (target, currentColor) => {
        const hexColor = colorToHex(currentColor);

        setColorPickerTarget(target);
        setTempColor(hexColor);
        setTempColorInput(hexColor.toUpperCase());
        setShowColorPicker(true);
    };

    const isTempColorValid = /^#[0-9a-fA-F]{6}$/.test(tempColorInput);


    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key !== "Escape") return;

            if (appConfirm.open) {
                setAppConfirm({
                    open: false,
                    title: "",
                    message: "",
                    onConfirm: null,
                });
            } else if (appAlert.open) {
                setAppAlert((prev) => ({
                    ...prev,
                    open: false,
                }));
            } else if (showTagManager) {
                setShowTagManager(false);
            } else if (showTagOptions) {
                setShowTagOptions(false);
            } else if (showTagSelectOptions) {
                setShowTagSelectOptions(false);
            } else if (showDepartmentManager) {
                setShowDepartmentManager(false);
                setDepartmentManagerSearch("");
                setNewDepartmentName("");
            } else if (showColorPicker) {
                setShowColorPicker(false);
            } else if (showEditForm) {
                setShowEditForm(false);
            } else if (showForm) {
                setShowForm(false);

                setNewName("");
                setNewDescription("");
                setNewDepartmentIds([]);
                setNewTagIds([]);
                setDevUrl("");
                setTestUrl("");
                setProdUrl("");
                setNewColor("Blue");
            } else if (selectedSystem) {
                setSelectedSystem(null);
            } else if (showLinkConfirm) {
                setShowLinkConfirm(false);
                setPendingUrl("");
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () =>
            window.removeEventListener("keydown", handleEscape);
    }, [
        appAlert.open,
        appConfirm.open,
        showTagManager,
        showDepartmentManager,
        showTagOptions,
        showTagSelectOptions,
        showColorPicker,
        showEditForm,
        showForm,
        selectedSystem,
        showLinkConfirm,
    ]);

    useEffect(() => {
        const handleSlashShortcut = (event) => {
            if (event.key !== "/") return;

            const activeElement = document.activeElement;
            const isTyping =
                activeElement &&
                (activeElement.tagName === "INPUT" ||
                    activeElement.tagName === "TEXTAREA" ||
                    activeElement.isContentEditable);

            if (isTyping) return;

            event.preventDefault();
            searchInputRef.current?.focus();
        };

        window.addEventListener("keydown", handleSlashShortcut);

        return () => window.removeEventListener("keydown", handleSlashShortcut);
    }, []);
    const sortedSystems = [...filteredSystems].sort((a, b) => {
        const aFavorite = isFavorite(a.id);
        const bFavorite = isFavorite(b.id);

        if (aFavorite && !bFavorite) return -1;
        if (!aFavorite && bFavorite) return 1;

        if (sortOption === "az") {
            return a.name.localeCompare(b.name, "tr");
        }

        if (sortOption === "za") {
            return b.name.localeCompare(a.name, "tr");
        }

        if (sortOption === "department") {
            const aDepartmentName =
                a.departments?.map((department) => department.name).join(", ") || "";

            const bDepartmentName =
                b.departments?.map((department) => department.name).join(", ") || "";

            const departmentCompare =
                aDepartmentName.localeCompare(
                    bDepartmentName,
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
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(url);
            } else {
                const textArea = document.createElement("textarea");
                textArea.value = url;
                textArea.style.position = "fixed";
                textArea.style.opacity = "0";

                document.body.appendChild(textArea);

                textArea.focus();
                textArea.select();

                document.execCommand("copy");

                document.body.removeChild(textArea);
            }

            showAlert(
                "Bağlantı panoya başarıyla kopyalandı.",
                "success",
                "Link Kopyalandı"
            );
        } catch (error) {
            console.error("Link kopyalanamadı:", error);

            showAlert(
                "Bağlantı panoya kopyalanamadı.",
                "error",
                "Kopyalama Başarısız"
            );
        }
    };

    const openLink = (url) => {
        setPendingUrl(url);
        setShowLinkConfirm(true);
    };

    const confirmOpenLink = () => {
        if (pendingUrl) {
            window.open(pendingUrl, "_blank", "noopener,noreferrer");
        }

        setShowLinkConfirm(false);
        setPendingUrl("");
    };

    const cancelOpenLink = () => {
        setShowLinkConfirm(false);
        setPendingUrl("");
    };

    const saveSystem = async () => {
        if (!newName.trim()) {
            showAlert(
                "Sistem adı alanını doldurmalısın.",
                "warning",
                "Eksik Bilgi"
            );
            return;
        }

        if (newDepartmentIds.length === 0) {
            showAlert(
                "Devam etmek için en az bir departman seçmelisin.",
                "warning",
                "Departman Seçilmedi"
            );
            return;
        }
        if (!prodUrl.trim()) {
            showAlert(
                "Production URL alanını doldurmalısın.",
                "warning",
                "Production URL Zorunlu"
            );
            return;
        }

        const newSystem = {
            name: newName,
            description: newDescription,
            departmentIds: newDepartmentIds,
            color: newColor,
            tags: uniqueTags
                .filter((tag) => newTagIds.includes(tag.id))
                .map((tag) => ({
                    name: tag.name,
                })),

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
            setSavingSystem(true);

            const minimumWait = new Promise((resolve) =>
                setTimeout(resolve, 1500)
            );

            const responsePromise = fetch(`${API_BASE_URL}/systems`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify(newSystem),
            });

            const [response] = await Promise.all([
                responsePromise,
                minimumWait
            ]);

            if (!response.ok) {
                const errorText = await response.text();
                console.log("DEPARTMENT DELETE STATUS:", response.status);
                console.log("DEPARTMENT DELETE RESPONSE:", errorText);
                if (response.status === 401) {
                    setAdminToken("");
                    sessionStorage.removeItem("adminToken");

                    setShowForm(false);

                    showAlert(
                        "Admin oturumunun süresi doldu. Lütfen tekrar giriş yap.",
                        "warning",
                        "Oturum Süresi Doldu"
                    );

                    return;
                }
                console.error("Sistem kayıt hatası:", response.status, errorText);

                showAlert(
                    errorText || `Sistem kaydedilemedi. Hata kodu: ${response.status}`,
                    "error",
                    "Kayıt Başarısız"
                );

                return;
            }

            const systemsResponse = await fetch(
                `${API_BASE_URL}/systems`
            );

            const updatedSystems = await systemsResponse.json();

            setSystems(updatedSystems);
            await refreshTags();

            setNewName("");
            setNewDescription("");
            setNewDepartmentIds([]);
            setNewTagIds([]);
            setDevUrl("");
            setTestUrl("");
            setProdUrl("");
            setNewColor("Blue");
            setShowForm(false);
        } catch (error) {
            console.error(error);

            showAlert(
                "Sistem kaydedilirken beklenmeyen bir hata oluştu.",
                "error",
                "Kayıt Başarısız"
            );
        } finally {
            setSavingSystem(false);
        }
    };

    if (loading) {
        return (
            <div className={`min-h-screen flex ${darkMode ? "bg-[#0b1220]" : "bg-[#f5f7fb]"}`}>
                <div className={`hidden lg:block w-64 h-screen border-r ${darkMode ? "bg-[#08111f] border-[#1b2a42]" : "bg-white border-[#e7ebf2]"}`} />
                <div className="flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="max-w-[1500px] mx-auto">
                        <div className={`h-3 w-24 rounded-full mb-3 animate-pulse ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                        <div className={`h-8 w-72 rounded-lg mb-6 animate-pulse ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                            {Array.from({ length: 8 }).map((_, index) => (
                                <div
                                    key={index}
                                    className={`rounded-2xl border p-4 animate-pulse ${darkMode ? "bg-[#111c2f] border-[#243651]" : "bg-white border-gray-200"}`}
                                >
                                    <div className={`h-1 w-full rounded-full mb-4 ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                                    <div className={`h-5 w-3/4 rounded mb-3 ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                                    <div className={`h-3 w-1/2 rounded mb-5 ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                                    <div className="flex gap-2 mb-5">
                                        <div className={`h-5 w-14 rounded-full ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                                        <div className={`h-5 w-16 rounded-full ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                                    </div>
                                    <div className={`h-10 w-full rounded-xl ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const adminLogin = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: adminUsername.trim(),
                    password: adminPassword,
                }),
            });

            if (!response.ok) {
                showAlert(
                    "Kullanıcı adı veya şifre hatalı. Bilgilerini kontrol edip tekrar dene.",
                    "error",
                    "Giriş Başarısız"
                );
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


            if (!rememberAdmin) {
                setAdminUsername("");
            }

            setAdminPassword("");
        } catch (error) {
            console.error(error);

            showAlert(
                "Admin girişi sırasında sunucuya ulaşılamadı.",
                "error",
                "Bağlantı Hatası"
            );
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

        setEditDepartmentIds(
            system.departments?.length > 0
                ? system.departments.map((department) => department.id)
                : system.departmentId
                    ? [system.departmentId]
                    : []
        );

        setEditColor(system.color || "Blue");

        setEditTagIds(
            system.tags?.map((tag) => tag.id) || []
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
        showConfirm(
            "Sistemi Sil",
            "Bu sistemi silmek istediğine emin misin? Bu işlem geri alınamaz.",
            async () => {
                try {
                    const response = await fetch(
                        `${API_BASE_URL}/systems/${id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${adminToken}`,
                            },
                        }
                    );

                    if (!response.ok) {
                        showAlert(
                            "Sistem silinemedi. Lütfen tekrar dene.",
                            "error",
                            "Silme Başarısız"
                        );
                        return;
                    }

                    setSystems((prev) =>
                        prev.filter((system) => system.id !== id)
                    );

                    // Sistem silinirken ona bağlı etiketler de veritabanından
                    // silinebilir. Sidebar'da artık var olmayan etiketleri tutma.
                    await refreshTags();

                    setFavoriteSystemIds((prev) => {
                        const updatedFavorites = prev.filter(
                            (favoriteId) => favoriteId !== id
                        );

                        localStorage.setItem(
                            "favoriteSystemIds",
                            JSON.stringify(updatedFavorites)
                        );

                        return updatedFavorites;
                    });

                    showAlert(
                        "Sistem başarıyla silindi.",
                        "success",
                        "Sistem Silindi"
                    );
                } catch (error) {
                    console.error(error);

                    showAlert(
                        "Sistem silinirken beklenmeyen bir hata oluştu.",
                        "error",
                        "Silme Başarısız"
                    );
                }
            }
        );
    };


    const addDepartment = async () => {
        const name = newDepartmentName.trim();

        if (!name) {
            showAlert(
                "Departman adı boş bırakılamaz.",
                "warning",
                "Departman Adı Gerekli"
            );
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/departments`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({
                    name: name,
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();

                console.error(
                    "Departman ekleme hatası:",
                    response.status,
                    errorText
                );

                if (response.status === 401) {
                    setAdminToken("");
                    sessionStorage.removeItem("adminToken");

                    showAlert(
                        "Admin oturumunun süresi doldu. Lütfen tekrar giriş yap.",
                        "warning",
                        "Oturum Süresi Doldu"
                    );

                    return;
                }

                if (response.status === 409) {
                    showAlert(
                        "Bu departman zaten mevcut.",
                        "warning",
                        "Departman Mevcut"
                    );

                    return;
                }

                showAlert(
                    errorText || "Departman eklenemedi.",
                    "error",
                    "Ekleme Başarısız"
                );

                return;
            }

            const departmentsResponse = await fetch(
                `${API_BASE_URL}/departments`
            );

            if (!departmentsResponse.ok) {
                throw new Error("Departman listesi yenilenemedi.");
            }

            const updatedDepartments =
                await departmentsResponse.json();

            setDepartments(updatedDepartments);
            setNewDepartmentName("");

            showAlert(
                `"${name}" departmanı başarıyla eklendi.`,
                "success",
                "Departman Eklendi"
            );
        } catch (error) {
            console.error("Departman ekleme hatası:", error);

            showAlert(
                "Departman eklenirken beklenmeyen bir hata oluştu.",
                "error",
                "Ekleme Başarısız"
            );
        }
    };

    const deleteDepartment = async (department) => {
        const usageCount = departmentUsageCounts[department.id] || 0;

        if (usageCount > 0) {
            showAlert(
                `"${department.name}" departmanı ${usageCount} sistemde kullanıldığı için silinemez.`,
                "warning",
                "Departman Kullanımda"
            );
            return;
        }

        showConfirm(
            "Departmanı Sil",
            `"${department.name}" departmanını silmek istediğine emin misin?`,
            async () => {
                try {
                    const response = await fetch(
                        `${API_BASE_URL}/departments/${department.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${adminToken}`,
                            },
                        }
                    );

                    if (!response.ok) {
                        const errorText = await response.text();

                        console.log("DEPARTMENT ADD STATUS:", response.status);
                        console.log("DEPARTMENT ADD RESPONSE:", errorText);

                        showAlert(
                            `Hata ${response.status}: ${errorText || "Departman eklenemedi."}`,
                            "error",
                            "Ekleme Başarısız"
                        );

                        return;
                    }

                    setDepartments((prev) =>
                        prev.filter((item) => item.id !== department.id)
                    );

                    setSelectedDepartments((prev) =>
                        prev.filter((id) => id !== department.id)
                    );

                    setNewDepartmentIds((prev) =>
                        prev.filter((id) => id !== department.id)
                    );

                    setEditDepartmentIds((prev) =>
                        prev.filter((id) => id !== department.id)
                    );

                    showAlert(
                        `"${department.name}" departmanı başarıyla silindi.`,
                        "success",
                        "Departman Silindi"
                    );
                } catch (error) {
                    console.error(error);

                    showAlert(
                        "Departman silinirken beklenmeyen bir hata oluştu.",
                        "error",
                        "Silme Başarısız"
                    );
                }
            }
        );
    };

    const addTag = async () => {
        const name = newTagName.trim();

        if (!name) {
            showAlert(
                "Etiket adı boş bırakılamaz.",
                "warning",
                "Etiket Adı Gerekli"
            );
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/tags`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({
                    name: name,
                }),
            });

            if (!response.ok) {
                if (response.status === 409) {
                    showAlert(
                        "Bu etiket zaten mevcut.",
                        "warning",
                        "Etiket Mevcut"
                    );
                    return;
                }

                const errorText = await response.text();

                showAlert(
                    errorText || "Etiket eklenemedi.",
                    "error",
                    "Ekleme Başarısız"
                );

                return;
            }

            setNewTagName("");

            await refreshTags();

            showAlert(
                `"${name}" etiketi başarıyla eklendi.`,
                "success",
                "Etiket Eklendi"
            );
        } catch (error) {
            console.error(error);

            showAlert(
                "Etiket eklenirken beklenmeyen bir hata oluştu.",
                "error",
                "Ekleme Başarısız"
            );
        }
    };

    const deleteTag = async (tag) => {
        if ((tagUsageCounts[tag.id] || 0) > 0) {
            showAlert(
                `"${tag.name}" etiketi ${tagUsageCounts[tag.id]} sistemde kullanıldığı için silinemez.`,
                "warning",
                "Etiket Kullanımda"
            );
            return;
        }

        showConfirm(
            "Etiketi Sil",
            `"${tag.name}" etiketini silmek istediğine emin misin?`,
            async () => {
                try {
                    const response = await fetch(
                        `${API_BASE_URL}/tags/${tag.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${adminToken}`,
                            },
                        }
                    );

                    if (!response.ok) {
                        if (response.status === 401) {
                            setAdminToken("");
                            sessionStorage.removeItem("adminToken");

                            showAlert(
                                "Admin oturumunun süresi doldu. Lütfen tekrar giriş yap.",
                                "warning",
                                "Oturum Süresi Doldu"
                            );

                            return;
                        }

                        if (response.status === 404) {
                            showAlert(
                                "Etiket bulunamadı. Sayfa güncel olmayabilir.",
                                "warning",
                                "Etiket Bulunamadı"
                            );
                            await refreshTags();
                            return;
                        }

                        if (response.status === 409) {
                            showAlert(
                                "Bu etiket bir sistemde kullanıldığı için silinemez.",
                                "warning",
                                "Etiket Kullanımda"
                            );
                            return;
                        }

                        const errorText = await response.text();
                        let message = "Etiket silinemedi.";

                        try {
                            const errorData = JSON.parse(errorText);

                            if (errorData.message) {
                                message = errorData.message;
                            }
                        } catch {
                            if (errorText) {
                                message = errorText;
                            }
                        }

                        showAlert(
                            message,
                            "error",
                            "Silme Başarısız"
                        );

                        return;
                    }

                    await refreshTags();

                    setSelectedTags((prev) => prev.filter((id) => id !== tag.id));
                    if (selectedTag === String(tag.id)) {
                        setSelectedTag("");
                    }

                    showAlert(
                        `"${tag.name}" etiketi başarıyla silindi.`,
                        "success",
                        "Etiket Silindi"
                    );
                } catch (error) {
                    console.error(error);

                    showAlert(
                        "Etiket silinirken beklenmeyen bir hata oluştu.",
                        "error",
                        "Silme Başarısız"
                    );
                }
            }
        );
    };


    const updateSystem = async () => {
        if (!editingSystem) return;

        if (!editName.trim()) {
            showAlert(
                "Sistem adı alanını doldurmalısın.",
                "warning",
                "Eksik Bilgi"
            );
            return;
        }

        if (editDepartmentIds.length === 0) {
            showAlert(
                "Devam etmek için en az bir departman seçmelisin.",
                "warning",
                "Departman Seçilmedi"
            );
            return;
        }

        if (!editProdUrl.trim()) {
            showAlert(
                "Production URL alanını doldurmalısın.",
                "warning",
                "Production URL Zorunlu"
            );
            return;
        }

        const updatedSystem = {
            id: editingSystem.id,
            name: editName.trim(),
            description: editDescription,
            departmentIds: editDepartmentIds,
            color: editColor,
            tags: uniqueTags
                .filter((tag) => editTagIds.includes(tag.id))
                .map((tag) => ({
                    name: tag.name,
                })),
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
            setUpdatingSystem(true);
            const response = await fetch(
                `${API_BASE_URL}/systems/${editingSystem.id}`,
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

                showAlert(
                    errorText || "Sistem güncellenemedi.",
                    "error",
                    "Güncelleme Başarısız"
                );
                return;
            }

            const systemsResponse = await fetch(
                `${API_BASE_URL}/systems`
            );

            const updatedSystems = await systemsResponse.json();

            setSystems(updatedSystems);
            await refreshTags();
            setShowEditForm(false);
            setEditingSystem(null);

            showAlert(
                "Sistem başarıyla güncellendi.",
                "success",
                "Sistem Güncellendi"
            );
        } catch (error) {
            console.error(error);

            showAlert(
                "Sistem güncellenirken beklenmeyen bir hata oluştu.",
                "error",
                "Güncelleme Başarısız"
            );
        } finally {
            setUpdatingSystem(false);
        }
    };

    if (isAdminPage && !adminToken) {
        return (
            <div
                className={`relative min-h-screen flex items-center justify-center p-6 overflow-hidden ${darkMode
                    ? "bg-gradient-to-br from-[#070d1c] via-[#0b1424] to-[#101b30] text-[#e7edf6]"
                    : "bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-900"
                    }`}
            >
                {appAlert.open && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#020617]/70 backdrop-blur-sm">
                        <div className={`w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl ${darkMode ? "bg-[#111c2f] border-[#2a3b56] text-[#e7edf6]" : "bg-white border-slate-200 text-slate-900"}`}>
                            <div className={`h-1.5 ${appAlert.type === "success" ? "bg-emerald-500" : appAlert.type === "error" ? "bg-red-500" : appAlert.type === "warning" ? "bg-amber-500" : "bg-blue-500"}`} />
                            <div className="p-7">
                                <h3 className="text-lg font-bold">{appAlert.title || "Bilgilendirme"}</h3>
                                <p className={`mt-2 text-sm leading-6 ${darkMode ? "text-[#91a3be]" : "text-slate-600"}`}>{appAlert.message}</p>
                                <div className="flex justify-end mt-6">
                                    <button type="button" onClick={() => setAppAlert((prev) => ({ ...prev, open: false }))} className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors">Tamam</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div
                    className={`w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl ${darkMode
                        ? "bg-[#111c2f] border-[#263650]"
                        : "bg-white border-slate-200"
                        }`}
                >
                    <div className="h-1.5 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400" />

                    <div className="p-8">
                        <div
                            className={`flex items-center justify-between pb-5 mb-6 border-b ${darkMode ? "border-slate-700" : "border-slate-200"
                                }`}
                        >
                            <span className="text-sm font-bold tracking-[0.18em] text-blue-600">
                                FERRE
                            </span>

                            <span
                                className={`text-xs font-medium ${darkMode ? "text-slate-400" : "text-slate-500"
                                    }`}
                            >
                                {isAdminPage ? "System Catalog Admin" : "System Catalog"}
                            </span>
                        </div>
                        <div className="mb-8">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 shrink-0 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shadow-sm">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className="w-6 h-6"
                                    >
                                        <rect x="3" y="11" width="18" height="10" rx="2" />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                </div>

                                <div>
                                    <h1 className="text-3xl font-bold tracking-tight leading-tight">
                                        Admin Girişi
                                    </h1>

                                    <p
                                        className={`text-sm mt-1.5 leading-relaxed ${darkMode ? "text-slate-400" : "text-slate-500"
                                            }`}
                                    >
                                        Sistem yönetimi için admin hesabınızla giriş yapın.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                adminLogin();
                            }}
                            className="grid gap-4"
                        >
                            <div>
                                <label className="block text-sm font-semibold mb-2">
                                    Kullanıcı Adı
                                </label>

                                <input
                                    type="text"
                                    autoCapitalize="none"
                                    autoCorrect="off"
                                    spellCheck={false}
                                    placeholder="Kullanıcı adı"
                                    value={adminUsername}
                                    onChange={(e) =>
                                        setAdminUsername(e.target.value)
                                    }
                                    className={`w-full h-12 border rounded-xl px-4 outline-none transition-all shadow-sm hover:border-slate-400 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                        ? "bg-[#0d1728] border-[#2a3b56] text-[#e7edf6] placeholder-[#667a99]"
                                        : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
                                        }`}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">
                                    Şifre
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Şifre"
                                        value={adminPassword}
                                        onChange={(e) => setAdminPassword(e.target.value)}
                                        className={`w-full h-12 border rounded-xl px-4 pr-12 outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                            ? "bg-[#0d1728] border-[#2a3b56] text-[#e7edf6] placeholder-[#667a99]"
                                            : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
                                            }`}
                                    />

                                    <button
                                        type="button"
                                        onMouseDown={() => setShowPassword(true)}
                                        onMouseUp={() => setShowPassword(false)}
                                        onMouseLeave={() => setShowPassword(false)}
                                        onTouchStart={() => setShowPassword(true)}
                                        onTouchEnd={() => setShowPassword(false)}
                                        className={`absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-200 active:scale-90 ${darkMode
                                            ? "text-slate-400 hover:text-white hover:bg-slate-800"
                                            : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                            }`}
                                    >

                                        <div className="relative w-5 h-5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                className={`absolute inset-0 w-5 h-5 transition-all duration-200 ${showPassword
                                                    ? "opacity-100 scale-100 rotate-0"
                                                    : "opacity-0 scale-75 -rotate-6"
                                                    }`}
                                            >
                                                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>

                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className={`absolute inset-0 w-5 h-5 transition-all duration-200 ${showPassword
                                                    ? "opacity-0 scale-75"
                                                    : "opacity-100 scale-100"
                                                    }`}
                                            >
                                                <path d="M3.5 11.5c2.2 2.8 5 4.2 8.5 4.2s6.3-1.4 8.5-4.2" />
                                                <path d="M6.5 14.2 5.3 16" />
                                                <path d="M10 15.4 9.6 17.5" />
                                                <path d="M14 15.4 14.4 17.5" />
                                                <path d="M17.5 14.2 18.7 16" />
                                            </svg>
                                        </div>

                                    </button>
                                </div>

                            </div>

                            <label
                                className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 cursor-pointer transition-all ${darkMode
                                    ? "bg-[#0d1728]/80 border-[#2a3b56] hover:border-[#3a4e6d]"
                                    : "bg-slate-50 border-slate-200 hover:border-slate-300"
                                    }`}
                            >
                                <div>
                                    <p
                                        className={`text-sm font-semibold ${darkMode ? "text-slate-200" : "text-slate-700"
                                            }`}
                                    >
                                        Kullanıcı adını hatırla
                                    </p>

                                    <p
                                        className={`text-xs mt-0.5 ${darkMode ? "text-slate-500" : "text-slate-400"
                                            }`}
                                    >
                                        Bir sonraki girişte kullanıcı adı otomatik doldurulur.
                                    </p>
                                </div>

                                <div className="relative shrink-0">
                                    <input
                                        type="checkbox"
                                        checked={rememberAdmin}
                                        onChange={(e) => setRememberAdmin(e.target.checked)}
                                        className="sr-only peer"
                                    />

                                    <div
                                        className={`w-11 h-6 rounded-full transition-all duration-200 ${rememberAdmin
                                            ? "bg-blue-600"
                                            : darkMode
                                                ? "bg-slate-700"
                                                : "bg-slate-300"
                                            }`}
                                    />

                                    <div
                                        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${rememberAdmin ? "translate-x-5" : "translate-x-0"
                                            }`}
                                    />
                                </div>
                            </label>


                            <button
                                type="submit"
                                className="w-full h-12 mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold shadow-md shadow-blue-500/20 transition-all hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
                            >
                                Giriş Yap
                            </button>

                        </form>

                        <button
                            type="button"
                            onClick={() => { window.location.href = "/"; }}
                            className={`w-full mt-3 text-sm font-medium ${darkMode
                                ? "text-slate-400 hover:text-white"
                                : "text-slate-500 hover:text-slate-900"
                                }`}
                        >
                            ← Sistem Kataloğuna Dön
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`min-h-screen flex overflow-x-hidden transition-colors duration-300 ${darkMode
                ? "bg-[#0b1220] text-[#e7edf6]"
                : "bg-[#f5f7fb] text-gray-900"
                }`}
        >

            {showDepartmentManager && (
                <div
                    className="fixed inset-0 z-[170] bg-slate-950/35 backdrop-blur-[2px]"
                    onClick={() => {
                        setShowDepartmentManager(false);
                        setDepartmentManagerSearch("");
                        setNewDepartmentName("");
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                w-[440px] max-w-[calc(100%-2rem)] max-h-[80vh]
                flex flex-col rounded-2xl border shadow-2xl ${darkMode
                                ? "bg-[#0f192b] border-[#263650] text-[#e7edf6]"
                                : "bg-white border-slate-200 text-slate-900"
                            }`}
                    >
                        {/* HEADER */}
                        <div
                            className={`px-5 py-5 border-b ${darkMode
                                ? "border-[#243651]"
                                : "border-slate-200"
                                }`}
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode
                                            ? "bg-blue-500/10 text-blue-300"
                                            : "bg-blue-50 text-blue-600"
                                            }`}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            className="w-5 h-5"
                                        >
                                            <path d="M3 21h18" />
                                            <path d="M5 21V7l7-4 7 4v14" />
                                            <path d="M9 21v-6h6v6" />
                                        </svg>
                                    </div>

                                    <div>
                                        <h2 className="text-base font-bold">
                                            Departmanları Yönet
                                        </h2>

                                        <p
                                            className={`text-xs mt-0.5 ${darkMode
                                                ? "text-slate-500"
                                                : "text-slate-400"
                                                }`}
                                        >
                                            {uniqueDepartments.length} toplam departman
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDepartmentManager(false);
                                        setDepartmentManagerSearch("");
                                        setNewDepartmentName("");
                                    }}
                                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition ${darkMode
                                        ? "text-slate-400 hover:text-white hover:bg-slate-800"
                                        : "text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                                        }`}
                                >
                                    ✕
                                </button>
                            </div>

                            {/* ARAMA */}
                            <div className="relative mt-5">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>

                                <input
                                    type="text"
                                    placeholder="Departman ara..."
                                    value={departmentManagerSearch}
                                    onChange={(e) =>
                                        setDepartmentManagerSearch(e.target.value)
                                    }
                                    className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                        ? "bg-[#0b1424] border-[#2a3b56] text-white placeholder-slate-600"
                                        : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white"
                                        }`}
                                />
                            </div>
                        </div>

                        {/* DEPARTMAN EKLE */}
                        <div className="px-5 pt-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newDepartmentName}
                                    onChange={(e) =>
                                        setNewDepartmentName(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            addDepartment();
                                        }
                                    }}
                                    placeholder="Yeni departman adı..."
                                    className={`flex-1 h-11 px-4 rounded-xl border text-sm outline-none transition-all
                            focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                            ? "bg-[#0b1424] border-[#2a3b56] text-white placeholder-slate-600"
                                            : "bg-white border-slate-200 text-slate-900 placeholder-slate-400"
                                        }`}
                                />

                                <button
                                    type="button"
                                    onClick={addDepartment}
                                    className="h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
                                >
                                    + Ekle
                                </button>
                            </div>
                        </div>

                        {/* ÖZET */}
                        <div className="grid grid-cols-2 gap-3 px-5 py-4">
                            <div
                                className={`rounded-xl border px-4 py-3 ${darkMode
                                    ? "bg-[#121e32] border-[#243651]"
                                    : "bg-slate-50 border-slate-200"
                                    }`}
                            >
                                <p
                                    className={`text-[11px] font-medium ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    Kullanılan
                                </p>

                                <p className="text-lg font-bold mt-0.5">
                                    {
                                        uniqueDepartments.filter(
                                            (department) =>
                                                (departmentUsageCounts[
                                                    department.id
                                                ] || 0) > 0
                                        ).length
                                    }
                                </p>
                            </div>

                            <div
                                className={`rounded-xl border px-4 py-3 ${darkMode
                                    ? "bg-[#121e32] border-[#243651]"
                                    : "bg-slate-50 border-slate-200"
                                    }`}
                            >
                                <p
                                    className={`text-[11px] font-medium ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    Kullanılmayan
                                </p>

                                <p className="text-lg font-bold mt-0.5">
                                    {
                                        uniqueDepartments.filter(
                                            (department) =>
                                                !(
                                                    departmentUsageCounts[
                                                    department.id
                                                    ] > 0
                                                )
                                        ).length
                                    }
                                </p>
                            </div>
                        </div>

                        {/* DEPARTMAN LİSTESİ */}
                        <div className="flex-1 overflow-y-auto px-5 pb-5">
                            {filteredManagerDepartments.length === 0 ? (
                                <div
                                    className={`py-14 text-center text-sm ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    {uniqueDepartments.length === 0
                                        ? "Henüz departman bulunmuyor."
                                        : "Aramayla eşleşen departman bulunamadı."}
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    {filteredManagerDepartments.map(
                                        (department) => {
                                            const usageCount =
                                                departmentUsageCounts[
                                                department.id
                                                ] || 0;

                                            const isUsed = usageCount > 0;

                                            return (
                                                <div
                                                    key={department.id}
                                                    className={`group flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 border transition ${darkMode
                                                        ? "border-transparent hover:border-[#30415e] hover:bg-[#152238]"
                                                        : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div
                                                            className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ${isUsed
                                                                ? darkMode
                                                                    ? "bg-blue-500/10 text-blue-300"
                                                                    : "bg-blue-50 text-blue-600"
                                                                : darkMode
                                                                    ? "bg-slate-800 text-slate-400"
                                                                    : "bg-slate-100 text-slate-500"
                                                                }`}
                                                        >
                                                            D
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold truncate">
                                                                {department.name}
                                                            </p>

                                                            <p
                                                                className={`text-[11px] mt-0.5 ${darkMode
                                                                    ? "text-slate-500"
                                                                    : "text-slate-400"
                                                                    }`}
                                                            >
                                                                {isUsed
                                                                    ? `${usageCount} sistemde kullanılıyor`
                                                                    : "Hiçbir sistemde kullanılmıyor"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        disabled={isUsed}
                                                        onClick={() =>
                                                            deleteDepartment(
                                                                department
                                                            )
                                                        }
                                                        title={
                                                            isUsed
                                                                ? "Kullanılan departman silinemez"
                                                                : "Departmanı sil"
                                                        }
                                                        className={`shrink-0 h-8 px-3 rounded-lg border text-xs font-semibold transition ${isUsed
                                                            ? darkMode
                                                                ? "border-slate-700 text-slate-600 cursor-not-allowed"
                                                                : "border-slate-200 text-slate-300 cursor-not-allowed"
                                                            : darkMode
                                                                ? "border-red-500/20 text-red-400 hover:bg-red-500/10 hover:border-red-500/40"
                                                                : "border-red-200 text-red-600 hover:bg-red-50"
                                                            }`}
                                                    >
                                                        Sil
                                                    </button>
                                                </div>
                                            );
                                        }
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showTagManager && (
                <div
                    className="fixed inset-0 z-[170] bg-slate-950/35 backdrop-blur-[2px]"
                    onClick={() => {
                        setShowTagManager(false);
                        setTagManagerSearch("");
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
    w-[440px] max-w-[calc(100%-2rem)] max-h-[80vh]
    flex flex-col rounded-2xl border shadow-2xl ${darkMode
                                ? "bg-[#0f192b] border-[#263650] text-[#e7edf6]"
                                : "bg-white border-slate-200 text-slate-900"
                            }`}
                    >
                        {/* HEADER */}
                        <div
                            className={`px-5 py-5 border-b ${darkMode ? "border-[#243651]" : "border-slate-200"
                                }`}
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode
                                            ? "bg-violet-500/10 text-violet-300"
                                            : "bg-violet-50 text-violet-600"
                                            }`}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            className="w-5 h-5"
                                        >
                                            <path d="M20 12l-8 8-9-9V4h7z" />
                                            <circle cx="7.5" cy="8.5" r="1.5" />
                                        </svg>
                                    </div>

                                    <div>
                                        <h2 className="text-base font-bold">
                                            Etiketleri Yönet
                                        </h2>

                                        <p
                                            className={`text-xs mt-0.5 ${darkMode
                                                ? "text-slate-500"
                                                : "text-slate-400"
                                                }`}
                                        >
                                            {uniqueTags.length} toplam etiket
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowTagManager(false);
                                        setTagManagerSearch("");
                                    }}
                                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition ${darkMode
                                        ? "text-slate-400 hover:text-white hover:bg-slate-800"
                                        : "text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                                        }`}
                                >
                                    ✕
                                </button>
                            </div>

                            {/* ARAMA */}
                            <div className="relative mt-5">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>

                                <input
                                    type="text"
                                    placeholder="Etiket ara..."
                                    value={tagManagerSearch}
                                    onChange={(e) =>
                                        setTagManagerSearch(e.target.value)
                                    }
                                    className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                        ? "bg-[#0b1424] border-[#2a3b56] text-white placeholder-slate-600"
                                        : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white"
                                        }`}
                                />
                            </div>
                        </div>

                        {/* ETİKET EKLE */}
                        <div className="px-5 pt-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newTagName}
                                    onChange={(e) => setNewTagName(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            addTag();
                                        }
                                    }}
                                    placeholder="Yeni etiket adı..."
                                    className={`flex-1 h-11 px-4 rounded-xl border text-sm outline-none transition-all
                focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500
                ${darkMode
                                            ? "bg-[#0b1424] border-[#2a3b56] text-white placeholder-slate-600"
                                            : "bg-white border-slate-200 text-slate-900 placeholder-slate-400"
                                        }`}
                                />

                                <button
                                    type="button"
                                    onClick={addTag}
                                    className="h-11 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold transition"
                                >
                                    + Ekle
                                </button>
                            </div>
                        </div>

                        {/* ÖZET */}
                        <div className="grid grid-cols-2 gap-3 px-5 py-4">
                            <div
                                className={`rounded-xl border px-4 py-3 ${darkMode
                                    ? "bg-[#121e32] border-[#243651]"
                                    : "bg-slate-50 border-slate-200"
                                    }`}
                            >
                                <p
                                    className={`text-[11px] font-medium ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    Kullanılan
                                </p>

                                <p className="text-lg font-bold mt-0.5">
                                    {
                                        uniqueTags.filter(
                                            (tag) =>
                                                (tagUsageCounts[tag.id] || 0) > 0
                                        ).length
                                    }
                                </p>
                            </div>

                            <div
                                className={`rounded-xl border px-4 py-3 ${darkMode
                                    ? "bg-[#121e32] border-[#243651]"
                                    : "bg-slate-50 border-slate-200"
                                    }`}
                            >
                                <p
                                    className={`text-[11px] font-medium ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    Kullanılmayan
                                </p>

                                <p className="text-lg font-bold mt-0.5">
                                    {
                                        uniqueTags.filter(
                                            (tag) =>
                                                !(tagUsageCounts[tag.id] > 0)
                                        ).length
                                    }
                                </p>
                            </div>
                        </div>

                        {/* ETİKET LİSTESİ */}
                        <div className="flex-1 overflow-y-auto px-5 pb-5">
                            {filteredManagerTags.length === 0 ? (
                                <div
                                    className={`py-14 text-center text-sm ${darkMode
                                        ? "text-slate-500"
                                        : "text-slate-400"
                                        }`}
                                >
                                    {uniqueTags.length === 0
                                        ? "Henüz etiket bulunmuyor."
                                        : "Aramayla eşleşen etiket bulunamadı."}
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    {filteredManagerTags.map((tag) => {
                                        const usageCount =
                                            tagUsageCounts[tag.id] || 0;

                                        const isUsed = usageCount > 0;

                                        return (
                                            <div
                                                key={tag.id}
                                                className={`group flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 border transition ${darkMode
                                                    ? "border-transparent hover:border-[#30415e] hover:bg-[#152238]"
                                                    : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div
                                                        className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ${isUsed
                                                            ? darkMode
                                                                ? "bg-blue-500/10 text-blue-300"
                                                                : "bg-blue-50 text-blue-600"
                                                            : darkMode
                                                                ? "bg-slate-800 text-slate-400"
                                                                : "bg-slate-100 text-slate-500"
                                                            }`}
                                                    >
                                                        #
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold truncate">
                                                            {tag.name}
                                                        </p>

                                                        <p
                                                            className={`text-[11px] mt-0.5 ${darkMode
                                                                ? "text-slate-500"
                                                                : "text-slate-400"
                                                                }`}
                                                        >
                                                            {isUsed
                                                                ? `${usageCount} sistemde kullanılıyor`
                                                                : "Hiçbir sistemde kullanılmıyor"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={isUsed}
                                                    onClick={() => deleteTag(tag)}
                                                    title={
                                                        isUsed
                                                            ? "Kullanımdaki etiket silinemez"
                                                            : "Etiketi sil"
                                                    }
                                                    className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center transition ${isUsed
                                                        ? darkMode
                                                            ? "text-slate-700 cursor-not-allowed"
                                                            : "text-slate-300 cursor-not-allowed"
                                                        : darkMode
                                                            ? "text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                                                            : "text-slate-400 hover:text-red-600 hover:bg-red-50"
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
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* ALT BİLGİ */}
                        <div
                            className={`px-5 py-4 border-t ${darkMode
                                ? "border-[#243651]"
                                : "border-slate-200"
                                }`}
                        >
                            <p
                                className={`text-[11px] leading-5 ${darkMode
                                    ? "text-slate-500"
                                    : "text-slate-400"
                                    }`}
                            >
                                Bir sistem tarafından kullanılan etiketler silinemez.
                                Önce ilgili sistemlerden etiketi kaldırmalısın.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {appAlert.open && (
                <div className="fixed inset-0 z-[230] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md">
                    <div
                        className={`w-full max-w-md overflow-hidden rounded-[28px] border shadow-2xl ${darkMode
                            ? "bg-[#111c2f] border-[#2a3b56] text-[#e7edf6]"
                            : "bg-white border-slate-200 text-slate-900"
                            }`}
                    >
                        <div
                            className={`h-1.5 ${appAlert.type === "success"
                                ? "bg-gradient-to-r from-emerald-600 to-green-400"
                                : appAlert.type === "error"
                                    ? "bg-gradient-to-r from-red-600 to-rose-400"
                                    : appAlert.type === "warning"
                                        ? "bg-gradient-to-r from-amber-500 to-orange-400"
                                        : "bg-gradient-to-r from-blue-600 to-cyan-400"
                                }`}
                        />

                        <div className="p-7">
                            <div className="flex items-start gap-4">
                                <div
                                    className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center text-xl font-bold ${appAlert.type === "success"
                                        ? "bg-emerald-500/10 text-emerald-500"
                                        : appAlert.type === "error"
                                            ? "bg-red-500/10 text-red-500"
                                            : appAlert.type === "warning"
                                                ? "bg-amber-500/10 text-amber-500"
                                                : "bg-blue-500/10 text-blue-500"
                                        }`}
                                >
                                    {appAlert.type === "success"
                                        ? "✓"
                                        : appAlert.type === "error"
                                            ? "!"
                                            : appAlert.type === "warning"
                                                ? "!"
                                                : "i"}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold">
                                        {appAlert.title ||
                                            (appAlert.type === "success"
                                                ? "İşlem Başarılı"
                                                : appAlert.type === "error"
                                                    ? "Bir Hata Oluştu"
                                                    : appAlert.type === "warning"
                                                        ? "Uyarı"
                                                        : "Bilgilendirme")}
                                    </h3>

                                    <p
                                        className={`mt-2 text-sm leading-6 ${darkMode
                                            ? "text-slate-400"
                                            : "text-slate-600"
                                            }`}
                                    >
                                        {appAlert.message}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-end mt-7">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setAppAlert((prev) => ({
                                            ...prev,
                                            open: false,
                                        }))
                                    }
                                    className="h-11 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-semibold shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    Tamam
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {appConfirm.open && (
                <div className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md">
                    <div
                        className={`w-full max-w-md overflow-hidden rounded-[28px] border shadow-2xl ${darkMode
                            ? "bg-[#111c2f] border-[#2a3b56] text-[#e7edf6]"
                            : "bg-white border-slate-200 text-slate-900"
                            }`}
                    >
                        <div className="h-1.5 bg-gradient-to-r from-red-600 via-rose-500 to-orange-400" />

                        <div className="p-7">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center bg-red-500/10 text-red-500 text-xl font-bold">
                                    !
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold tracking-[0.18em] text-red-500 uppercase">
                                        Onay Gerekiyor
                                    </p>

                                    <h3 className="text-lg font-bold mt-1">
                                        {appConfirm.title}
                                    </h3>

                                    <p
                                        className={`mt-2 text-sm leading-6 ${darkMode
                                            ? "text-slate-400"
                                            : "text-slate-600"
                                            }`}
                                    >
                                        {appConfirm.message}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-7">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setAppConfirm({
                                            open: false,
                                            title: "",
                                            message: "",
                                            onConfirm: null,
                                        })
                                    }
                                    className={`h-11 px-5 rounded-xl border text-sm font-semibold transition-all ${darkMode
                                        ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-[#1c2b44] hover:text-white"
                                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                                        }`}
                                >
                                    Vazgeç
                                </button>

                                <button
                                    type="button"
                                    onClick={async () => {
                                        const action = appConfirm.onConfirm;

                                        setAppConfirm({
                                            open: false,
                                            title: "",
                                            message: "",
                                            onConfirm: null,
                                        });

                                        if (action) {
                                            await action();
                                        }
                                    }}
                                    className="h-11 px-5 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 text-white text-sm font-semibold shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    Evet, Sil
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showLinkConfirm && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md">
                    <div
                        className={`w-full max-w-lg overflow-hidden rounded-[28px] border shadow-2xl ${darkMode
                            ? "bg-[#111c2f] border-[#2a3b56] text-[#e7edf6]"
                            : "bg-white border-slate-200 text-slate-900"
                            }`}
                    >
                        <div className="h-1.5 bg-gradient-to-r from-blue-600 via-cyan-500 to-sky-400" />

                        <div className="p-7">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 shrink-0 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shadow-sm">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="w-6 h-6"
                                    >
                                        <path d="M14 3h7v7" />
                                        <path d="M10 14 21 3" />
                                        <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
                                    </svg>
                                </div>

                                <div className="flex-1">
                                    <p className="text-xs font-bold tracking-[0.16em] text-blue-600 uppercase">
                                        Harici Bağlantı
                                    </p>

                                    <h2 className="text-2xl font-bold tracking-tight mt-1">
                                        Bağlantıyı açmak istiyor musunuz?
                                    </h2>

                                    <p
                                        className={`text-sm mt-2 leading-relaxed ${darkMode ? "text-slate-400" : "text-slate-500"
                                            }`}
                                    >
                                        Bu bağlantı yeni bir sekmede açılacak.
                                    </p>
                                </div>
                            </div>

                            <div
                                className={`mt-6 rounded-2xl border p-4 ${darkMode
                                    ? "bg-[#0d1728] border-[#2a3b56]"
                                    : "bg-slate-50 border-slate-200"
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />

                                    <span
                                        className={`text-xs font-semibold ${darkMode ? "text-slate-400" : "text-slate-500"
                                            }`}
                                    >
                                        Açılacak adres
                                    </span>
                                </div>

                                <p
                                    className={`text-sm font-medium break-all leading-relaxed ${darkMode ? "text-slate-200" : "text-slate-700"
                                        }`}
                                >
                                    {pendingUrl}
                                </p>
                            </div>

                            <div
                                className={`flex items-center justify-end gap-3 mt-7 pt-5 border-t ${darkMode ? "border-slate-700" : "border-slate-200"
                                    }`}
                            >
                                <button
                                    type="button"
                                    onClick={cancelOpenLink}
                                    className={`h-11 px-5 rounded-xl border text-sm font-semibold transition-all ${darkMode
                                        ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-[#1c2b44] hover:text-white"
                                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                                        }`}
                                >
                                    Vazgeç
                                </button>

                                <button
                                    type="button"
                                    onClick={confirmOpenLink}
                                    className="h-11 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold shadow-md shadow-blue-500/20 transition-all hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                                >
                                    Bağlantıyı Aç
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Mobil menüyü kapat"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-[70] bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-[80] h-screen w-72 overflow-y-auto border-r p-5 transition-all duration-300 lg:z-50 lg:translate-x-0 ${sidebarOpen
                    ? "translate-x-0 lg:w-64"
                    : "-translate-x-full lg:w-20"
                    } ${darkMode
                        ? "bg-[#08111f] border-[#1b2a42]"
                        : "bg-white border-[#e7ebf2]"
                    }`}
            >

                <button
                    type="button"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className={`w-full flex items-center ${sidebarOpen ? "justify-end" : "justify-center"
                        } mb-4 transition-colors ${darkMode ? "text-[#7185a6] hover:text-[#d9e3f1]" : "text-gray-500 hover:text-gray-900"}`}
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
                        className={`my-4 h-px w-full ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"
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
                                className={`text-[11px] font-medium tracking-[0.16em] uppercase ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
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
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/10 transition-all duration-200"
                                    : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                : darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[#c3cee0] hover:bg-[#1b2940]/80 hover:text-white transition-all duration-200"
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
                                selectedDepartments.length > 0
                                    ? darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/10 transition-all duration-200"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                    : darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[#c3cee0] hover:bg-[#1b2940]/80 hover:text-white transition-all duration-200"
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
                                        className={`w-4 h-4 transition-transform duration-200 ${showDepartmentMenu ? "rotate-180" : ""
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
                                            ? "text-[#c3cee0] hover:bg-[#1b2940]"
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
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                                if (!sidebarOpen) {
                                    setSidebarOpen(true);
                                    setShowTagMenu(true);
                                } else {
                                    setShowTagMenu(!showTagMenu);
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();

                                    if (!sidebarOpen) {
                                        setSidebarOpen(true);
                                        setShowTagMenu(true);
                                    } else {
                                        setShowTagMenu(!showTagMenu);
                                    }
                                }
                            }}
                            className={
                                selectedTags.length > 0
                                    ? darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/10 transition-all duration-200 cursor-pointer"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200 cursor-pointer"
                                    : darkMode
                                        ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[#c3cee0] hover:bg-[#1b2940]/80 hover:text-white transition-all duration-200 cursor-pointer"
                                        : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 cursor-pointer"
                            }
                        >
                            <div className="flex items-center justify-between w-full">
                                <div
                                    className={`flex items-center ${sidebarOpen
                                        ? "justify-start gap-3"
                                        : "justify-center w-full"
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
                                        className={`w-4 h-4 transition-transform duration-200 ${showTagMenu ? "rotate-180" : ""
                                            }`}
                                    >
                                        <path d="M6 9l6 6 6-6" />
                                    </svg>
                                )}
                            </div>
                        </div>

                        {sidebarOpen && showTagMenu && (
                            <div className="mt-1 ml-3 space-y-1">

                                {uniqueTags.map((tag) => (
                                    <div
                                        key={tag.id}
                                        className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg transition ${darkMode
                                            ? "hover:bg-[#1b2940]"
                                            : "hover:bg-blue-50"
                                            }`}
                                    >
                                        <label
                                            className={`flex flex-1 items-center gap-3 px-2 py-1 text-sm cursor-pointer ${darkMode
                                                ? "text-[#c3cee0]"
                                                : "text-gray-600"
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

                                            <span className="flex-1 truncate">
                                                {tag.name}
                                            </span>
                                        </label>
                                    </div>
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
                            setSelectedDepartments([]);
                            setSelectedTags([]);
                        }}
                        className={
                            showFavoritesOnly
                                ? darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/10 transition-all duration-200"
                                    : "group w-full flex items-center gap-3 px-3 py-3 rounded-xl bg-blue-50 text-blue-700 transition-all duration-200"
                                : darkMode
                                    ? "group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[#c3cee0] hover:bg-[#1b2940]/80 hover:text-white transition-all duration-200"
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
                                <span>Favorilerim ({favoriteSystemsCount})</span>
                            )}
                        </div>
                    </button>

                </nav>
            </aside>

            <main
                className={`w-full flex-1 min-w-0 transition-all duration-300 ${sidebarOpen ? "lg:ml-64" : "lg:ml-20"
                    }`}
            >

                {/* ÜST NAVBAR */}
                <header
                    className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${darkMode
                        ? "bg-[#0d1728]/95 border-[#1b2a42]"
                        : "bg-white/95 border-[#e7ebf2]"
                        } backdrop-blur-xl`}
                >
                    <div
                        className={
                            isAdminMode
                                ? "flex flex-col gap-3 px-3 py-3 sm:px-6 xl:flex-row xl:items-center xl:justify-between"
                                : "flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:px-6"
                        }
                    >

                        {/* SOL TARAF */}
                        <div
                            className={
                                isAdminMode
                                    ? "flex w-full min-w-0 items-center gap-2 sm:gap-3 xl:w-auto"
                                    : "flex w-full min-w-0 items-center gap-2 sm:flex-1 sm:gap-3"
                            }
                        >

                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                aria-label="Mobil menüyü aç"
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors lg:hidden ${darkMode
                                    ? "bg-[#121d30] border-[#263650] text-[#c3cee0] hover:bg-[#1b2940]"
                                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                                    }`}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="h-5 w-5"
                                >
                                    <path d="M4 6h16" />
                                    <path d="M4 12h16" />
                                    <path d="M4 18h16" />
                                </svg>
                            </button>

                            {/* ARAMA */}
                            <div className="group relative w-full min-w-0 sm:w-64 lg:w-80 xl:flex-none">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] transition ${darkMode
                                        ? "text-[#667a99] group-focus-within:text-blue-400"
                                        : "text-[#91a3be] group-focus-within:text-blue-600"
                                        }`}
                                >
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>

                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder="Sistem ara..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className={`h-11 w-full min-w-0 pl-11 pr-10 rounded-xl border text-sm outline-none transition-all duration-200 ${darkMode
                                        ? "bg-[#121d30] border-[#263650] text-slate-100 placeholder-slate-500 focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                        : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                        }`}
                                />

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                        className={`absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-md transition ${darkMode
                                            ? "text-[#667a99] hover:text-white hover:bg-[#1b2940]"
                                            : "text-[#91a3be] hover:text-gray-700 hover:bg-gray-200"
                                            }`}
                                        title="Aramayı temizle"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>

                            {/* AYRAÇ */}
                            <div
                                className={`hidden sm:block h-7 w-px ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"
                                    }`}
                            />

                            {/* SIRALAMA */}
                            <div
                                className={`relative flex h-11 w-36 shrink-0 items-center gap-2 rounded-xl border pl-3 pr-3 transition sm:w-auto sm:min-w-[180px] ${darkMode
                                    ? "bg-[#111d31] border-[#263854] hover:border-[#3a5071]"
                                    : "bg-gray-50 border-gray-200 hover:border-gray-300"
                                    }`}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`w-[18px] h-[18px] shrink-0 ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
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
                                    className={`min-w-0 flex-1 appearance-none bg-transparent pr-6 text-sm font-medium outline-none cursor-pointer ${darkMode ? "text-slate-200" : "text-gray-700"
                                        }`}
                                >
                                    <option
                                        value="az"
                                        className={darkMode ? "bg-[#111d31] text-[#e7edf6]" : "bg-white text-gray-900"}
                                    >
                                        İsim: A-Z
                                    </option>

                                    <option
                                        value="za"
                                        className={darkMode ? "bg-[#111d31] text-[#e7edf6]" : "bg-white text-gray-900"}
                                    >
                                        İsim: Z-A
                                    </option>

                                    <option
                                        value="department"
                                        className={darkMode ? "bg-[#111d31] text-[#e7edf6]" : "bg-white text-gray-900"}
                                    >
                                        Departmana göre
                                    </option>
                                </select>

                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className={`absolute right-3 w-4 h-4 pointer-events-none ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                        }`}
                                >
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </div>
                        </div>

                        {/* SAĞ TARAF */}
                        <div
                            className={
                                isAdminMode
                                    ? "flex w-full items-center justify-end gap-2 sm:gap-3 xl:ml-auto xl:w-auto"
                                    : "flex w-full items-center justify-end gap-2 sm:w-auto sm:shrink-0 sm:gap-3"
                            }
                        >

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
                                    ? "bg-[#121d30] border-[#263650] hover:border-slate-600 hover:bg-slate-800"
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
                                        ? "opacity-100 scale-100 rotate-0 text-sky-300"
                                        : "opacity-0 scale-50 -rotate-90"
                                        }`}
                                >
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
                                </svg>
                            </button>

                            {/* AYRAÇ */}
                            <div
                                className={`hidden md:block h-7 w-px ${darkMode ? "bg-[#1b2a42]" : "bg-gray-200"
                                    }`}
                            />

                            {/* GÖRÜNÜM SEÇİMİ */}
                            <div
                                className={`flex items-center p-1 rounded-xl border ${darkMode
                                    ? "bg-[#111d31] border-[#263854]"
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
                                            ? "text-[#7890b2] hover:text-[#e7edf6] hover:bg-[#1b2940]"
                                            : "text-[#667a99] hover:text-gray-900 hover:bg-white"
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
                                            ? "text-[#7890b2] hover:text-[#e7edf6] hover:bg-[#1b2940]"
                                            : "text-[#667a99] hover:text-gray-900 hover:bg-white"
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

                            

                            {isAdminMode && (
                                <button
                                    type="button"
                                    onClick={adminLogout}
                                    className={`h-11 px-5 rounded-xl border text-sm font-semibold transition-all ${darkMode
                                        ? "bg-[#111d31] text-[#cbd5e1] border-[#263854] hover:bg-[#17263d] hover:border-[#3a5071] hover:text-white"
                                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                                        }`}
                                >
                                    Admin Çıkış
                                </button>
                            )}

                        </div>
                    </div>

                    {/* ALT MAVİ ÇİZGİ */}
                    <div className={`h-px ${darkMode ? "bg-[#1f3150]" : "bg-blue-600/20"}`} />
                </header>

                <div className="p-4 sm:p-6 lg:p-8">

                    {isAdminMode && (
                        <section className="max-w-[1500px] mx-auto mb-4">
                            <div
                                className={`flex items-center justify-between rounded-xl border px-5 py-3 ${darkMode
                                        ? "bg-[#101a2d] border-[#263650]"
                                        : "bg-white border-slate-200"
                                    }`}
                            >
                                <div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h1 className="text-lg font-bold">
                                                System Catalog Admin
                                            </h1>

                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${darkMode
                                                        ? "bg-blue-500/10 text-blue-300"
                                                        : "bg-blue-50 text-blue-700"
                                                    }`}
                                            >
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                Yönetim
                                            </span>
                                        </div>

                                        <div
                                            className={`mt-1 flex items-center gap-4 text-xs ${darkMode ? "text-slate-400" : "text-slate-500"
                                                }`}
                                        >
                                            <span><strong>{systems.length}</strong> Sistem</span>
                                            <span><strong>{uniqueDepartments.length}</strong> Departman</span>
                                            <span><strong>{uniqueTags.length}</strong> Etiket</span>
                                        </div>
                                    </div>

                                    
                                    
                                </div>


                            </div>
                        </section>
                    )}

                    {isAdminMode && (
                        <section className="mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h2 className="text-lg font-bold">
                                        Hızlı İşlemler
                                    </h2>

                                    
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(true)}
                                    className={`text-left p-4 rounded-xl border transition-all hover:-translate-y-0.5 ${darkMode
                                        ? "bg-[#101a2d] border-[#263650] hover:border-blue-500/40"
                                        : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-md"
                                        }`}
                                >
                                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-3">
                                        +
                                    </div>

                                    <h3 className="font-bold">
                                        Yeni Sistem
                                    </h3>

                                    <p
                                        className={`text-xs mt-1 ${darkMode
                                            ? "text-slate-500"
                                            : "text-slate-500"
                                            }`}
                                    >
                                        Kataloğa yeni sistem ve bağlantılar ekleyin.
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowDepartmentManager(true)}
                                    className={`text-left p-5 rounded-2xl border transition-all hover:-translate-y-0.5 ${darkMode
                                        ? "bg-[#101a2d] border-[#263650] hover:border-emerald-500/40"
                                        : "bg-white border-slate-200 hover:border-emerald-300 hover:shadow-md"
                                        }`}
                                >
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
                                        D
                                    </div>

                                    <h3 className="font-bold">
                                        Departmanlar
                                    </h3>

                                    <p
                                        className={`text-xs mt-1 ${darkMode
                                            ? "text-slate-500"
                                            : "text-slate-500"
                                            }`}
                                    >
                                        Departmanları oluşturun veya yönetin.
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowTagManager(true)}
                                    className={`text-left p-5 rounded-2xl border transition-all hover:-translate-y-0.5 ${darkMode
                                        ? "bg-[#101a2d] border-[#263650] hover:border-violet-500/40"
                                        : "bg-white border-slate-200 hover:border-violet-300 hover:shadow-md"
                                        }`}
                                >
                                    <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 flex items-center justify-center mb-4">
                                        #
                                    </div>

                                    <h3 className="font-bold">
                                        Etiketler
                                    </h3>

                                    <p
                                        className={`text-xs mt-1 ${darkMode
                                            ? "text-slate-500"
                                            : "text-slate-500"
                                            }`}
                                    >
                                        Etiketleri oluşturun ve düzenleyin.
                                    </p>
                                </button>
                            </div>
                        </section>
                    )}



                    {/* SAYFA ÖZETİ / AKTİF FİLTRELER */}
                    <section className="max-w-[1500px] mx-auto mb-6">
                        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                            <div>
                                <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${darkMode ? "text-blue-400" : "text-blue-600"}`}>
                                    Sistem Kataloğu
                                </p>
                                <div className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
                                    <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? "text-[#f1f5f9]" : "text-gray-900"}`}>
                                        Sistemler ve Servisler
                                    </h1>
                                    <span className={`pb-1 text-sm font-medium ${darkMode ? "text-[#8295b1]" : "text-gray-500"}`}>
                                        {sortedSystems.length} sonuç
                                    </span>
                                </div>
                                <p className={`mt-2 max-w-2xl text-sm leading-6 ${darkMode ? "text-[#91a3be]" : "text-gray-500"}`}>
                                    Uygulama, servis ve ortam bağlantılarına tek ekrandan hızlıca erişin.
                                </p>
                            </div>

                            {(search || selectedDepartments.length > 0 || selectedTags.length > 0 || showFavoritesOnly) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setSelectedDepartment("");
                                        setSelectedTag("");
                                        setSelectedDepartments([]);
                                        setSelectedTags([]);
                                        setShowFavoritesOnly(false);
                                    }}
                                    className={`h-10 px-4 rounded-xl border text-sm font-semibold transition-colors ${darkMode
                                        ? "bg-[#111d31] border-[#2a3d59] text-[#b9c7da] hover:bg-[#17263d] hover:text-white"
                                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                        }`}
                                >
                                    Filtreleri temizle
                                </button>
                            )}
                        </div>

                        {(search || selectedDepartments.length > 0 || selectedTags.length > 0 || showFavoritesOnly) && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {search && (
                                    <span className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${darkMode ? "bg-[#111d31] border-[#2a3d59] text-[#b9c7da]" : "bg-white border-gray-200 text-gray-600"}`}>
                                        Arama: “{search}”
                                    </span>
                                )}
                                {selectedDepartments.map((id) => {
                                    const department = uniqueDepartments.find((item) => item.id === id);
                                    return department ? (
                                        <span key={id} className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-medium ${darkMode ? "bg-blue-500/10 border-blue-500/20 text-blue-300" : "bg-blue-50 border-blue-100 text-blue-700"}`}>
                                            {department.name}
                                        </span>
                                    ) : null;
                                })}
                                {selectedTags.map((id) => {
                                    const tag = uniqueTags.find((item) => item.id === id);
                                    return tag ? (
                                        <span key={id} className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-medium ${darkMode ? "bg-violet-500/10 border-violet-500/20 text-violet-300" : "bg-violet-50 border-violet-100 text-violet-700"}`}>
                                            {tag.name}
                                        </span>
                                    ) : null;
                                })}
                                {showFavoritesOnly && (
                                    <span className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-medium ${darkMode ? "bg-amber-500/10 border-amber-500/20 text-amber-300" : "bg-amber-50 border-amber-100 text-amber-700"}`}>
                                        ★ Favoriler
                                    </span>
                                )}
                            </div>
                        )}
                    </section>




                    {isAdminMode && showForm && (
                        <div className="fixed inset-0 bg-[#020617]/65 backdrop-blur-sm flex items-center justify-center z-50 p-4">

                            <div
                                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-7 ${darkMode
                                    ? "bg-[#111c2f] text-[#e7edf6] border border-[#263650]"
                                    : "bg-white text-gray-900"
                                    }`}
                            >

                                <div className="flex justify-between items-start gap-4 mb-7">
                                    <div>
                                        <h2 className="text-2xl font-bold tracking-tight">
                                            Yeni Sistem Ekle
                                        </h2>

                                        <p
                                            className={`text-sm mt-1 ${darkMode ? "text-[#91a3be]" : "text-[#667a99]"
                                                }`}
                                        >
                                            Sistem bilgilerini, etiketlerini ve ortam bağlantılarını tanımlayın.
                                            <p className="text-xs text-red-500 mt-2">
                                                * ile işaretlenen alanlar zorunludur.
                                            </p>
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false);

                                            setNewName("");
                                            setNewDescription("");
                                            setNewDepartmentIds([]);
                                            setTagSearch("");
                                            setShowTagSelectOptions(false);
                                            setNewTagIds([]);
                                            setDevUrl("");
                                            setTestUrl("");
                                            setProdUrl("");
                                            setNewColor("Blue");
                                        }}
                                        className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl transition-all ${darkMode
                                            ? "text-[#667a99] hover:text-white hover:bg-[#1b2940]"
                                            : "text-[#91a3be] hover:text-gray-900 hover:bg-gray-100"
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
                                            ? "bg-[#152238] border-[#263650]"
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
                                                <p className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"}`}>
                                                    Sistemin temel bilgileri
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-3">
                                            <label
                                                className={`text-sm font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-700"
                                                    }`}
                                            >
                                                Sistem Adı <span className="text-red-500">*</span>
                                            </label>

                                            <input
                                                type="text"
                                                placeholder="Sistem adı"
                                                value={newName}
                                                onChange={(e) => setNewName(e.target.value)}
                                                className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                    ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                    : "bg-white text-gray-900 border-gray-300"
                                                    }`}
                                            />

                                            <textarea
                                                placeholder="Açıklama"
                                                value={newDescription}
                                                onChange={(e) => setNewDescription(e.target.value)}
                                                rows="3"
                                                className={`w-full border rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                    ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                    : "bg-white text-gray-900 border-gray-300"
                                                    }`}
                                            />

                                            <div>

                                                <div className="flex items-center justify-between mb-2">
                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-slate-300" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Departman <span className="text-red-500">*</span>
                                                    </label>


                                                </div>

                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <label
                                                            className={`text-sm font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-700"
                                                                }`}
                                                        >
                                                            Departmanlar
                                                        </label>

                                                        {newDepartmentIds.length > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setNewDepartmentIds([])}
                                                                className={`text-xs font-semibold transition ${darkMode
                                                                    ? "text-[#91a3be] hover:text-white"
                                                                    : "text-gray-400 hover:text-red-500"
                                                                    }`}
                                                            >
                                                                Tümünü temizle
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* SEÇİLEN DEPARTMANLAR */}
                                                    {newDepartmentIds.length > 0 && (
                                                        <div className="flex flex-wrap gap-2">
                                                            {uniqueDepartments
                                                                .filter((department) =>
                                                                    newDepartmentIds.includes(department.id)
                                                                )
                                                                .map((department) => (
                                                                    <div
                                                                        key={department.id}
                                                                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${darkMode
                                                                            ? "bg-blue-500/10 border-blue-500/20 text-blue-300"
                                                                            : "bg-blue-50 border-blue-100 text-blue-700"
                                                                            }`}
                                                                    >
                                                                        <span>{department.name}</span>

                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setNewDepartmentIds((prev) =>
                                                                                    prev.filter(
                                                                                        (id) => id !== department.id
                                                                                    )
                                                                                )
                                                                            }
                                                                            className={`text-base leading-none transition ${darkMode
                                                                                ? "text-blue-300 hover:text-white"
                                                                                : "text-blue-400 hover:text-blue-700"
                                                                                }`}
                                                                            title="Departmanı kaldır"
                                                                        >
                                                                            ×
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                        </div>
                                                    )}

                                                    {/* ARAMA KUTUSU */}
                                                    <div className="relative" ref={departmentDropdownRef}>
                                                        <div
                                                            className={`relative flex items-center rounded-xl border transition-all ${showDepartmentOptions
                                                                ? "ring-4 ring-blue-500/10 border-blue-500"
                                                                : darkMode
                                                                    ? "border-[#2a3b56]"
                                                                    : "border-gray-300"
                                                                } ${darkMode ? "bg-[#0d1728]" : "bg-white"}`}
                                                        >
                                                            <svg
                                                                className={`absolute left-4 h-4 w-4 ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                                    }`}
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                                strokeWidth="2"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                                                                />
                                                            </svg>

                                                            <input
                                                                type="text"
                                                                value={departmentSearch}
                                                                onChange={(e) => {
                                                                    setDepartmentSearch(e.target.value);
                                                                    setShowDepartmentOptions(true);
                                                                }}
                                                                onFocus={() => setShowDepartmentOptions(true)}
                                                                placeholder="Departman ara veya seç..."
                                                                className={`w-full h-12 bg-transparent pl-11 pr-12 text-sm outline-none ${darkMode
                                                                    ? "text-[#e7edf6] placeholder:text-[#667a99]"
                                                                    : "text-gray-900 placeholder:text-gray-400"
                                                                    }`}
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() => setShowDepartmentOptions((prev) => !prev)}
                                                                className={`absolute right-3 flex h-7 w-7 items-center justify-center rounded-lg transition ${darkMode
                                                                    ? "text-[#667a99] hover:bg-[#1b2940] hover:text-white"
                                                                    : "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                                                    }`}
                                                            >
                                                                <svg
                                                                    className={`h-4 w-4 transition-transform ${showDepartmentOptions ? "rotate-180" : ""
                                                                        }`}
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        d="m6 9 6 6 6-6"
                                                                    />
                                                                </svg>
                                                            </button>
                                                        </div>

                                                        {/* DROPDOWN */}
                                                        {showDepartmentOptions && (
                                                            <div
                                                                className={`absolute z-50 mt-2 w-full overflow-hidden rounded-xl border shadow-xl ${darkMode
                                                                    ? "bg-[#0d1728] border-[#2a3b56]"
                                                                    : "bg-white border-gray-200"
                                                                    }`}
                                                            >
                                                                <div className="max-h-80 overflow-y-auto py-1">
                                                                    {uniqueDepartments
                                                                        .filter((department) =>
                                                                            department.name
                                                                                .toLowerCase()
                                                                                .includes(departmentSearch.trim().toLowerCase())
                                                                        )
                                                                        .map((department) => {
                                                                            const selected = newDepartmentIds.includes(department.id);

                                                                            return (
                                                                                <button
                                                                                    key={department.id}
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setNewDepartmentIds((prev) =>
                                                                                            selected
                                                                                                ? prev.filter((id) => id !== department.id)
                                                                                                : [...prev, department.id]
                                                                                        );
                                                                                    }}
                                                                                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${darkMode
                                                                                        ? "hover:bg-[#121d30]"
                                                                                        : "hover:bg-gray-50"
                                                                                        }`}
                                                                                >
                                                                                    <div className="flex items-center gap-3">
                                                                                        <div
                                                                                            className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${selected
                                                                                                ? "border-blue-600 bg-blue-600"
                                                                                                : darkMode
                                                                                                    ? "border-[#40526f]"
                                                                                                    : "border-gray-300"
                                                                                                }`}
                                                                                        >
                                                                                            {selected && (
                                                                                                <svg
                                                                                                    className="h-3.5 w-3.5 text-white"
                                                                                                    fill="none"
                                                                                                    viewBox="0 0 24 24"
                                                                                                    stroke="currentColor"
                                                                                                    strokeWidth="3"
                                                                                                >
                                                                                                    <path
                                                                                                        strokeLinecap="round"
                                                                                                        strokeLinejoin="round"
                                                                                                        d="m5 12 4 4L19 6"
                                                                                                    />
                                                                                                </svg>
                                                                                            )}
                                                                                        </div>

                                                                                        <span
                                                                                            className={`text-sm font-medium ${darkMode ? "text-[#d7e0ed]" : "text-gray-700"
                                                                                                }`}
                                                                                        >
                                                                                            {department.name}
                                                                                        </span>
                                                                                    </div>

                                                                                    {selected && (
                                                                                        <span className="text-xs font-semibold text-blue-500">
                                                                                            Seçildi
                                                                                        </span>
                                                                                    )}
                                                                                </button>
                                                                            );
                                                                        })}

                                                                    {uniqueDepartments.filter((department) =>
                                                                        department.name
                                                                            .toLowerCase()
                                                                            .includes(departmentSearch.trim().toLowerCase())
                                                                    ).length === 0 && (
                                                                            <div
                                                                                className={`px-4 py-6 text-center text-sm ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                                                    }`}
                                                                            >
                                                                                Departman bulunamadı.
                                                                            </div>
                                                                        )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <p className={`text-xs ${darkMode ? "text-[#667a99]" : "text-gray-400"}`}>
                                                        Bir veya birden fazla departman seçebilirsin.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Etiket */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                    className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                        }`}
                                                >
                                                    Sistemi tanımlayan etiketleri ekleyin
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">

                                            <div className="flex justify-end">
                                                {newTagIds.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setNewTagIds([])}
                                                        className={`text-xs font-semibold transition ${darkMode
                                                            ? "text-[#91a3be] hover:text-white"
                                                            : "text-gray-400 hover:text-red-500"
                                                            }`}
                                                    >
                                                        Tümünü temizle
                                                    </button>
                                                )}
                                            </div>

                                            {/* SEÇİLEN ETİKETLER */}
                                            {newTagIds.length > 0 && (
                                                <div className="flex flex-wrap gap-2">
                                                    {uniqueTags
                                                        .filter((tag) => newTagIds.includes(tag.id))
                                                        .map((tag) => (
                                                            <div
                                                                key={tag.id}
                                                                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${darkMode
                                                                    ? "bg-purple-500/10 border-purple-500/20 text-purple-300"
                                                                    : "bg-purple-50 border-purple-100 text-purple-700"
                                                                    }`}
                                                            >
                                                                <span>{tag.name}</span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setNewTagIds((prev) =>
                                                                            prev.filter((id) => id !== tag.id)
                                                                        )
                                                                    }
                                                                    className={`text-base leading-none transition ${darkMode
                                                                        ? "text-purple-300 hover:text-white"
                                                                        : "text-purple-400 hover:text-purple-700"
                                                                        }`}
                                                                    title="Etiketi kaldır"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        ))}
                                                </div>
                                            )}

                                            {/* ETİKET ARAMA */}
                                            <div className="relative" ref={tagDropdownRef}>
                                                <div
                                                    className={`relative flex items-center rounded-xl border transition-all ${showTagSelectOptions
                                                        ? "ring-4 ring-purple-500/10 border-purple-500"
                                                        : darkMode
                                                            ? "border-[#2a3b56]"
                                                            : "border-gray-300"
                                                        } ${darkMode ? "bg-[#0d1728]" : "bg-white"}`}
                                                >
                                                    <svg
                                                        className={`absolute left-4 h-4 w-4 ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                            }`}
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                                                        />
                                                    </svg>

                                                    <input
                                                        type="text"
                                                        value={tagSearch}
                                                        onChange={(e) => {
                                                            setTagSearch(e.target.value);
                                                            setShowTagSelectOptions(true);
                                                        }}
                                                        onFocus={() => setShowTagSelectOptions(true)}
                                                        placeholder="Etiket ara veya seç..."
                                                        className={`w-full h-12 bg-transparent pl-11 pr-12 text-sm outline-none ${darkMode
                                                            ? "text-[#e7edf6] placeholder:text-[#667a99]"
                                                            : "text-gray-900 placeholder:text-gray-400"
                                                            }`}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowTagSelectOptions((prev) => !prev)
                                                        }
                                                        className={`absolute right-3 flex h-7 w-7 items-center justify-center rounded-lg transition ${darkMode
                                                            ? "text-[#667a99] hover:bg-[#1b2940] hover:text-white"
                                                            : "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                                            }`}
                                                    >
                                                        <svg
                                                            className={`h-4 w-4 transition-transform ${showTagSelectOptions ? "rotate-180" : ""
                                                                }`}
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="m6 9 6 6 6-6"
                                                            />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* ETİKET LİSTESİ */}
                                                {showTagSelectOptions && (
                                                    <div
                                                        className={`absolute z-50 mt-2 w-full overflow-hidden rounded-xl border shadow-xl ${darkMode
                                                            ? "bg-[#0d1728] border-[#2a3b56]"
                                                            : "bg-white border-gray-200"
                                                            }`}
                                                    >
                                                        <div className="max-h-80 overflow-y-auto py-1">
                                                            {uniqueTags
                                                                .filter((tag) =>
                                                                    tag.name
                                                                        .toLowerCase()
                                                                        .includes(tagSearch.trim().toLowerCase())
                                                                )
                                                                .map((tag) => {
                                                                    const selected =
                                                                        newTagIds.includes(tag.id);

                                                                    return (
                                                                        <button
                                                                            key={tag.id}
                                                                            type="button"
                                                                            onClick={() => {
                                                                                setNewTagIds((prev) =>
                                                                                    selected
                                                                                        ? prev.filter(
                                                                                            (id) => id !== tag.id
                                                                                        )
                                                                                        : [...prev, tag.id]
                                                                                );
                                                                            }}
                                                                            className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${darkMode
                                                                                ? "hover:bg-[#121d30]"
                                                                                : "hover:bg-gray-50"
                                                                                }`}
                                                                        >
                                                                            <div className="flex items-center gap-3">
                                                                                <div
                                                                                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${selected
                                                                                        ? "border-purple-600 bg-purple-600"
                                                                                        : darkMode
                                                                                            ? "border-[#40526f]"
                                                                                            : "border-gray-300"
                                                                                        }`}
                                                                                >
                                                                                    {selected && (
                                                                                        <svg
                                                                                            className="h-3.5 w-3.5 text-white"
                                                                                            fill="none"
                                                                                            viewBox="0 0 24 24"
                                                                                            stroke="currentColor"
                                                                                            strokeWidth="3"
                                                                                        >
                                                                                            <path
                                                                                                strokeLinecap="round"
                                                                                                strokeLinejoin="round"
                                                                                                d="m5 12 4 4L19 6"
                                                                                            />
                                                                                        </svg>
                                                                                    )}
                                                                                </div>

                                                                                <span
                                                                                    className={`text-sm font-medium ${darkMode
                                                                                        ? "text-[#d7e0ed]"
                                                                                        : "text-gray-700"
                                                                                        }`}
                                                                                >
                                                                                    {tag.name}
                                                                                </span>
                                                                            </div>

                                                                            {selected && (
                                                                                <span className="text-xs font-semibold text-purple-500">
                                                                                    Seçildi
                                                                                </span>
                                                                            )}
                                                                        </button>
                                                                    );
                                                                })}

                                                            {uniqueTags.filter((tag) =>
                                                                tag.name
                                                                    .toLowerCase()
                                                                    .includes(tagSearch.trim().toLowerCase())
                                                            ).length === 0 && (
                                                                    <div
                                                                        className={`px-4 py-6 text-center text-sm ${darkMode
                                                                            ? "text-[#667a99]"
                                                                            : "text-gray-400"
                                                                            }`}
                                                                    >
                                                                        Etiket bulunamadı.
                                                                    </div>
                                                                )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <p
                                                className={`text-xs ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                    }`}
                                            >
                                                Bir veya birden fazla etiket seçebilirsin.
                                            </p>
                                        </div>

                                    </div>

                                    {/* Ortam Bağlantıları */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                    className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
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
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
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
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            {/* TEST */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-amber-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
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
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            {/* PRODUCTION */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Production <span className="text-red-500">*</span>
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    placeholder="https://example.com"
                                                    value={prodUrl}
                                                    onChange={(e) => setProdUrl(e.target.value)}
                                                    required
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 ${darkMode
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                        </div>
                                    </div>

                                    {/* Kart Rengi */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                        className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                            }`}
                                                    >
                                                        Sistemi ayırt etmek için bir vurgu rengi seçin
                                                    </p>
                                                </div>
                                            </div>

                                            <div
                                                className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${darkMode
                                                    ? "bg-[#162238] border-[#30415e] text-[#c3cee0]"
                                                    : "bg-white border-gray-200 text-gray-600"
                                                    }`}
                                            >
                                                <span
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: colorToHex(newColor) }}
                                                />

                                                <span className="text-xs font-semibold">
                                                    {newColor.startsWith("#") && newColor !== "#64748b"
                                                        ? "Özel Renk"
                                                        : newColor === "Blue"
                                                            ? "Mavi"
                                                            : newColor === "Green"
                                                                ? "Yeşil"
                                                                : newColor === "Purple"
                                                                    ? "Mor"
                                                                    : newColor === "Red"
                                                                        ? "Kırmızı"
                                                                        : newColor === "Orange"
                                                                            ? "Turuncu"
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
                                            <button
                                                type="button"
                                                title="Özel renk seç"
                                                aria-label="Yeni sistem için özel renk seç"
                                                onClick={() => openColorPicker("new", newColor)}
                                                className={`relative w-11 h-11 rounded-xl cursor-pointer transition-all duration-200 hover:scale-105 overflow-hidden border border-gray-300 ${newColor.startsWith("#") && newColor !== "#64748b"
                                                    ? "ring-4 ring-blue-500/30 scale-105"
                                                    : "opacity-80 hover:opacity-100"
                                                    }`}
                                                style={{
                                                    background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
                                                }}
                                            >
                                                <span className="absolute inset-0 flex items-center justify-center">
                                                    <span className="w-5 h-5 rounded-full bg-white text-gray-700 flex items-center justify-center text-sm font-bold shadow">
                                                        {newColor.startsWith("#") && newColor !== "#64748b" ? "✓" : "+"}
                                                    </span>
                                                </span>
                                            </button>

                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false);

                                            setNewName("");
                                            setNewDescription("");
                                            setNewDepartmentIds([]);
                                            setNewTagIds([]);
                                            setTagSearch("");
                                            setShowTagSelectOptions(false);
                                            setDevUrl("");
                                            setTestUrl("");
                                            setProdUrl("");
                                            setNewColor("Blue");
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
                                        onClick={saveSystem}
                                        disabled={savingSystem}
                                        className={`h-11 px-6 rounded-xl text-white text-sm font-semibold transition-all
        ${savingSystem
                                                ? "bg-blue-500/70 cursor-not-allowed"
                                                : "bg-blue-600 hover:bg-blue-500 active:scale-[0.98]"
                                            }
    `}
                                    >
                                        {savingSystem ? (
                                            <span className="flex items-center gap-2">
                                                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                                Kaydediliyor...
                                            </span>
                                        ) : (
                                            "Kaydet"
                                        )}
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}

                    {selectedSystem && (
                        <div className="fixed inset-0 bg-[#020617]/65 backdrop-blur-sm flex items-center justify-center z-[80] p-4">
                            <div
                                className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border ${darkMode
                                    ? "bg-[#111c2f] text-[#e7edf6] border-[#263650]"
                                    : "bg-white text-gray-900 border-gray-200"
                                    }`}
                            >

                                <div
                                    className="h-1.5 w-full"
                                    style={{
                                        backgroundColor: colorToHex(selectedSystem.color),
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
                                                className={`text-sm mt-2 font-medium ${darkMode ? "text-[#c3cee0]" : "text-[#667a99]"
                                                    }`}
                                            >
                                                {selectedSystem.departments?.length > 0
                                                    ? selectedSystem.departments
                                                        .map((department) => department.name)
                                                        .join(", ")
                                                    : "Departman yok"}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 w-fit">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFavorite(selectedSystem.id);
                                                }}
                                                className={`w-10 h-10 flex items-center justify-center rounded-xl text-2xl transition-all ${isFavorite(selectedSystem.id)
                                                    ? darkMode
                                                        ? "bg-yellow-400/10 text-yellow-400"
                                                        : "bg-yellow-50 text-yellow-500"
                                                    : darkMode
                                                        ? "text-gray-600 hover:text-yellow-400 hover:bg-[#1b2940]"
                                                        : "text-[#c3cee0] hover:text-yellow-500 hover:bg-gray-100"
                                                    }`}
                                                title={
                                                    isFavorite(selectedSystem.id)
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
                                                    ? "text-[#91a3be] hover:text-white"
                                                    : "text-[#667a99] hover:text-black"
                                                    }`}
                                                title="Kapat"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </div>

                                    <div
                                        className={`rounded-2xl p-4 mb-6 border ${darkMode
                                            ? "bg-[#152238] border-[#263854]"
                                            : "bg-gray-50 border-gray-200"
                                            }`}
                                    >
                                        <p
                                            className={`text-[11px] font-bold tracking-wider uppercase mb-2 ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                }`}
                                        >
                                            Açıklama
                                        </p>

                                        <p
                                            className={`text-sm leading-6 ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                }`}
                                        >
                                            {selectedSystem.description?.trim()
                                                ? selectedSystem.description
                                                : "Açıklama girilmemiş."}
                                        </p>
                                    </div>

                                    <p
                                        className={`text-[11px] font-bold tracking-wider uppercase mb-3 ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                            }`}
                                    >
                                    </p>

                                    {selectedSystem.tags?.length > 0 && (
                                        <div className="mb-6">
                                            <p
                                                className={`text-[11px] font-bold tracking-wider uppercase mb-3 ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                    }`}
                                            >
                                                Etiketler
                                            </p>

                                            <div className="flex flex-wrap gap-2">
                                                {selectedSystem.tags.map((tag) => (
                                                    <span
                                                        key={tag.id}
                                                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold ${darkMode
                                                            ? "bg-[#162238] border-[#30415e] text-[#c3cee0]"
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
                                        className={`text-[11px] font-bold tracking-wider uppercase mb-3 ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                            }`}
                                    >
                                        Bağlantılar
                                    </p>

                                    <div className="grid gap-3">
                                        {selectedSystem.links
                                            ?.filter(
                                                (link) =>
                                                    isAdminMode ||
                                                    link.environment === "Production"
                                            )
                                            .map((link) => (
                                                <div
                                                    key={link.id}
                                                    className={`flex flex-col gap-2 ${isAdminMode ? "sm:flex-row sm:items-center" : ""
                                                        }`}
                                                >
                                                    {isAdminMode && (
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold mb-1 ${darkMode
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
                                                            <EnvIcon environment={link.environment} />
                                                            {link.environment}
                                                        </span>
                                                    )}

                                                    <div
                                                        className={`flex flex-1 items-center border rounded-xl overflow-hidden transition-all ${darkMode
                                                            ? "bg-[#101a2c] border-[#283952] hover:border-[#385071]"
                                                            : "bg-gray-50 border-gray-200 hover:border-blue-200 hover:bg-white"
                                                            }`}
                                                    >
                                                        <span
                                                            className={`flex-1 min-w-0 px-4 py-3 text-sm truncate font-medium
                                                            transition-colors duration-200
                                                            ${darkMode
                                                                    ? "text-[#c3cee0] group-hover/url:text-gray-100"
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
                                                                ? "border-[#30415e] text-[#c3cee0] hover:bg-[#1c2b44] hover:text-white"
                                                                : "border-gray-200 text-[#667a99] hover:bg-gray-100 hover:text-gray-900"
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


                    <div className="max-w-[1500px] mx-auto mb-6">


                    </div>

                    {sortedSystems.length === 0 ? (
                        <div className={`max-w-2xl mx-auto mt-10 rounded-2xl border px-6 py-10 text-center ${darkMode ? "bg-[#111c2f] border-[#243651]" : "bg-white border-gray-200"}`}>
                            <div className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl ${darkMode ? "bg-[#18263d] text-[#91a3be]" : "bg-gray-100 text-gray-500"}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>
                            </div>
                            <h3 className={`mt-4 text-base font-semibold ${darkMode ? "text-[#e7edf6]" : "text-gray-900"}`}>
                                {systems.length === 0
                                    ? "Henüz sistem eklenmemiş"
                                    : showFavoritesOnly
                                        ? "Henüz favori sistemin yok"
                                        : "Eşleşen sistem bulunamadı"}
                            </h3>
                            <p className={`mt-1 text-sm ${darkMode ? "text-[#8295b1]" : "text-gray-500"}`}>
                                {systems.length === 0
                                    ? "İlk sistemi ekleyerek kataloğu oluşturmaya başla."
                                    : showFavoritesOnly
                                        ? "Sık kullandığın sistemleri yıldızlayarak burada toplayabilirsin."
                                        : "Arama ifadesini veya aktif filtreleri değiştirerek tekrar deneyebilirsin."}
                            </p>

                            <div className="mt-5 flex items-center justify-center gap-3">
                                {systems.length === 0 && isAdminMode && (
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(true)}
                                        className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
                                    >
                                        + İlk sistemi ekle
                                    </button>
                                )}

                                {systems.length > 0 && showFavoritesOnly && (
                                    <button
                                        type="button"
                                        onClick={() => setShowFavoritesOnly(false)}
                                        className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
                                    >
                                        Tüm sistemlere göz at
                                    </button>
                                )}

                                {systems.length > 0 && !showFavoritesOnly && (search || selectedDepartments.length > 0 || selectedTags.length > 0) && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setSelectedDepartment("");
                                            setSelectedTag("");
                                            setSelectedDepartments([]);
                                            setSelectedTags([]);
                                        }}
                                        className={`h-10 px-5 rounded-xl border text-sm font-semibold transition-colors ${darkMode ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-[#1b2940]" : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                                    >
                                        Filtreleri temizle
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div
                            className={
                                viewMode === "grid"
                                    ? "max-w-[1500px] mx-auto grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                                    : "max-w-[1500px] mx-auto flex flex-col gap-3"
                            }
                        >
                            {sortedSystems.map((system) => (
                                <div
                                    key={system.id}
                                    onClick={() => setSelectedSystem(system)}
                                    className={`group relative overflow-hidden border rounded-2xl
            transition-all duration-300 cursor-pointer
            hover:-translate-y-px hover:shadow-[0_12px_28px_rgba(0,0,0,0.18)]
            ${darkMode
                                            ? "bg-[#111c2f] border-[#243651] hover:border-[#365173] shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
                                            : "bg-gradient-to-br from-white to-gray-50/60 border-gray-200/80 hover:border-blue-200 shadow-md shadow-gray-200/50"
                                        }
            ${isFavorite(system.id)
                                            ? darkMode
                                                ? "ring-1 ring-amber-400/40"
                                                : "ring-1 ring-amber-300"
                                            : ""
                                        }
            ${viewMode === "list"
                                            ? "flex flex-col xl:flex-row xl:items-center gap-3 p-4"
                                            : "flex flex-col p-4"
                                        }`}
                                >

                                    {/* ADMIN ÜÇ NOKTA MENÜSÜ */}
                                    {isAdminMode && (
                                        <div
                                            className="absolute top-3 right-3 z-30"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenAdminMenuId((prev) =>
                                                        prev === system.id ? null : system.id
                                                    )
                                                }
                                                className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold transition-all ${darkMode
                                                    ? "bg-[#162238]/95 border border-[#30415e] text-slate-300 hover:bg-[#1d2c46] hover:text-white"
                                                    : "bg-white/95 border border-slate-200 text-slate-500 hover:text-slate-900 hover:shadow-md"
                                                    }`}
                                            >
                                                ⋯
                                            </button>

                                            {openAdminMenuId === system.id && (
                                                <div
                                                    className={`absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border p-1.5 shadow-xl ${darkMode
                                                            ? "bg-[#111c2f] border-[#30415e]"
                                                            : "bg-white border-slate-200"
                                                        }`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setOpenAdminMenuId(null);
                                                            editSystem(system);
                                                        }}
                                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition ${darkMode
                                                                ? "text-slate-300 hover:bg-[#19263d] hover:text-white"
                                                                : "text-slate-700 hover:bg-slate-100"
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

                                                    <div
                                                        className={`my-1 h-px ${darkMode ? "bg-[#263650]" : "bg-slate-100"
                                                            }`}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setOpenAdminMenuId(null);
                                                            deleteSystem(system.id);
                                                        }}
                                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition ${darkMode
                                                                ? "text-red-400 hover:bg-red-500/10"
                                                                : "text-red-600 hover:bg-red-50"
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
                                    )}

                                    {/* KART ÜST RENK ÇİZGİSİ */}
                                    <div
                                        className="absolute top-0 left-0 w-full h-1"
                                        style={{
                                            backgroundColor: colorToHex(system.color),
                                        }}
                                    />

                                    <div
                                        className="absolute -top-16 -right-16 w-36 h-36 rounded-full opacity-[0.035] blur-2xl pointer-events-none transition-all duration-500 group-hover:opacity-[0.06]"
                                        style={{
                                            backgroundColor: colorToHex(system.color),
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
                                            ${darkMode ? "text-slate-500" : "text-[#c3cee0]"}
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
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div>
                                                <h2
                                                    className={`text-[18px] font-semibold tracking-tight leading-tight transition-all duration-300 ${darkMode
                                                        ? "text-[#edf3fb] group-hover:text-blue-300"
                                                        : "text-gray-900 group-hover:text-blue-700"
                                                        }`}
                                                >
                                                    {highlightMatch(system.name, search)}
                                                </h2>

                                                <div className="mt-2 flex items-start gap-2">
                                                    <span
                                                        className="w-1.5 h-1.5 rounded-full shrink-0 mt-2"
                                                        style={{
                                                            backgroundColor: colorToHex(system.color),
                                                        }}
                                                    />

                                                    <div className="flex flex-wrap gap-1.5 min-w-0">
                                                        {(system.departments?.length > 0
                                                            ? system.departments
                                                            : system.department
                                                                ? [system.department]
                                                                : []
                                                        ).map((department) => (
                                                            <button
                                                                key={department.id}
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelectedDepartments([department.id]);
                                                                    setSelectedTags([]);
                                                                    setSelectedTag("");
                                                                    setSelectedDepartment("");
                                                                    setShowFavoritesOnly(false);
                                                                    setSidebarOpen(true);
                                                                    setShowDepartmentMenu(true);
                                                                }}
                                                                title={`"${department.name}" departmanına göre filtrele`}
                                                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition ${darkMode
                                                                    ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-300"
                                                                    : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700"
                                                                    }`}
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3 shrink-0">
                                                                    <path d="M3 21h18" />
                                                                    <path d="M5 21V7l7-4 7 4v14" />
                                                                    <path d="M9 21v-6h6v6" />
                                                                </svg>
                                                                {department.name}
                                                            </button>
                                                        ))}

                                                        {!system.departments?.length && !system.department && (
                                                            <span
                                                                className={`text-xs font-semibold ${darkMode ? "text-[#91a3be]" : "text-[#667a99]"
                                                                    }`}
                                                            >
                                                                Departman yok
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className={`flex items-center gap-2 ${isAdminMode ? "mr-11" : ""}`}>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleFavorite(system.id);
                                                    }}
                                                    className={`relative w-9 h-9 flex items-center justify-center rounded-xl
                                                    transition-all duration-300
                                                    ${isFavorite(system.id)
                                                            ? darkMode
                                                                ? "bg-yellow-400/10 text-yellow-400 shadow-sm shadow-yellow-400/10"
                                                                : "bg-yellow-50 text-yellow-500 border border-yellow-200 shadow-sm"
                                                            : darkMode
                                                                ? "text-gray-600 hover:text-yellow-400 hover:bg-[#1b2940]"
                                                                : "text-[#c3cee0] hover:text-yellow-500 hover:bg-gray-100"
                                                        }
                                                    hover:scale-110 active:scale-95
                                                `}
                                                    title={
                                                        isFavorite(system.id)
                                                            ? "Favoriden çıkar"
                                                            : "Favoriye ekle"
                                                    }
                                                >
                                                    <span
                                                        className={`transition-all duration-300 ${isFavorite(system.id)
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
                                                    <button
                                                        key={tag.id}
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedTags([tag.id]);
                                                            setSelectedDepartments([]);
                                                            setSelectedDepartment("");
                                                            setSelectedTag("");
                                                            setShowFavoritesOnly(false);
                                                            setSidebarOpen(true);
                                                            setShowTagMenu(true);
                                                        }}
                                                        title={`"${tag.name}" etiketine göre filtrele`}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold tracking-wide transition-all ${darkMode
                                                            ? "bg-[#1b2940] border-[#30415e] text-[#c3cee0] hover:bg-violet-500/10 hover:border-violet-500/30 hover:text-violet-300"
                                                            : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-violet-50 hover:border-violet-200 hover:text-violet-700"
                                                            }`}
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3 shrink-0">
                                                            <path d="M20 12l-8 8-9-9V4h7z" />
                                                            <circle cx="7.5" cy="8.5" r="1.5" />
                                                        </svg>
                                                        {tag.name}
                                                    </button>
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
                                                        isAdminMode ||
                                                        link.environment === "Production"
                                                )
                                                .map((link) => (
                                                    <div
                                                        key={link.id}
                                                        className={`flex items-center min-w-0 max-w-md rounded-lg border overflow-hidden ${darkMode
                                                            ? "bg-[#0d1728] border-[#2a3d59]"
                                                            : "bg-gray-50 border-gray-200"
                                                            }`}
                                                    >
                                                        {isAdminMode && (
                                                            <span
                                                                className={`flex items-center gap-1 px-2.5 py-2 text-xs font-semibold shrink-0 ${link.environment === "Development"
                                                                    ? darkMode ? "text-blue-300" : "text-blue-700"
                                                                    : link.environment === "Test"
                                                                        ? darkMode ? "text-amber-300" : "text-amber-700"
                                                                        : darkMode ? "text-green-300" : "text-green-700"
                                                                    }`}
                                                            >
                                                                <EnvIcon environment={link.environment} />
                                                                {link.environment}
                                                            </span>
                                                        )}

                                                        <span
                                                            className={`px-3 py-2 text-xs truncate min-w-0 ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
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
                                                                ? "border-[#30415e] text-[#91a3be] hover:bg-[#1b2940] hover:text-white"
                                                                : "border-gray-200 text-[#667a99] hover:bg-gray-100"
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
                                            className={`space-y-3 flex-1 pt-4 border-t ${darkMode ? "border-[#25344d]" : "border-gray-100"
                                                }`}
                                        >
                                            {system.links
                                                ?.filter(
                                                    (link) =>
                                                        isAdminMode ||
                                                        link.environment === "Production"
                                                )
                                                .map((link) => (
                                                    <div key={link.id} className="space-y-2">
                                                        {isAdminMode && (
                                                            <span
                                                                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold min-w-28 text-center ${darkMode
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
                                                                <EnvIcon environment={link.environment} />
                                                                {link.environment}
                                                            </span>
                                                        )}

                                                        <div
                                                            className={`group/url flex items-center border rounded-xl overflow-hidden
                                                                transition-all duration-300
                                                                ${darkMode
                                                                    ? "bg-[#101a2c] border-[#283952] hover:border-blue-500/50 hover:bg-[#111d31]"
                                                                    : "bg-gray-50/70 border-gray-200 hover:bg-white hover:border-blue-300"
                                                                }
                                                                hover:shadow-lg hover:shadow-blue-500/5
                                                            `}
                                                        >
                                                            <span
                                                                className={`flex-1 min-w-0 px-4 py-3 text-sm truncate font-medium
                                                                    transition-colors duration-200
                                                                    ${darkMode
                                                                        ? "text-[#c3cee0] group-hover/url:text-gray-100"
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
                                                                    ? "border-[#30415e] text-[#c3cee0] hover:bg-[#1b2940] hover:text-white"
                                                                    : "border-gray-200 text-[#667a99] hover:bg-gray-100 hover:text-gray-900"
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

                                </div>
                            ))}
                        </div>
                    )}


                    {showEditForm && editingSystem && (
                        <div className="fixed inset-0 bg-[#020617]/65 backdrop-blur-sm flex items-center justify-center z-[90] p-4">
                            <div
                                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl ${darkMode
                                    ? "bg-[#111c2f] text-[#e7edf6] border-[#263650]"
                                    : "bg-white text-gray-900 border-gray-200"
                                    }`}
                            >
                                <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400" />

                                <div className="p-7">

                                    <div className="flex items-start justify-between gap-4 mb-6">
                                        <div>
                                            <h2 className="text-2xl font-bold tracking-tight">
                                                Sistemi Düzenle
                                            </h2>

                                            <p
                                                className={`text-sm mt-1 ${darkMode ? "text-[#91a3be]" : "text-[#667a99]"
                                                    }`}
                                            >
                                                Sistem bilgilerini, etiketlerini ve ortam bağlantılarını güncelleyin.
                                            </p>

                                            <p className="text-xs text-red-500 mt-2">
                                                * ile işaretlenen alanlar zorunludur.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setShowEditForm(false)}
                                            className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl transition-all ${darkMode
                                                ? "text-[#667a99] hover:text-white hover:bg-[#1b2940]"
                                                : "text-[#91a3be] hover:text-gray-900 hover:bg-gray-100"
                                                }`}
                                        >
                                            ×
                                        </button>
                                    </div>

                                    {/* Genel Bilgiler */}
                                    <div
                                        className={`rounded-2xl border p-5 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                    <path d="M4 4h16v16H4z" />
                                                    <path d="M8 8h8" />
                                                    <path d="M8 12h8" />
                                                </svg>
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold">
                                                    Genel Bilgiler
                                                </h3>

                                                <p
                                                    className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                        }`}
                                                >
                                                    Sistemin temel bilgilerini güncelleyin
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-4">
                                            <div>

                                                <label
                                                    className={`block text-xs font-semibold mb-2 ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                        }`}
                                                >
                                                    Sistem Adı <span className="text-red-500">*</span>
                                                </label>

                                                <input
                                                    type="text"
                                                    placeholder="Sistem adı"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    className={`block text-xs font-semibold mb-2 ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                        }`}
                                                >
                                                    Açıklama
                                                </label>

                                                <textarea
                                                    placeholder="Açıklama"
                                                    value={editDescription}
                                                    onChange={(e) => setEditDescription(e.target.value)}
                                                    rows="3"
                                                    className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            <div>


                                                <div className="flex items-center justify-between mb-2">
                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Departman <span className="text-red-500">*</span>
                                                    </label>


                                                </div>

                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">

                                                        {editDepartmentIds.length > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditDepartmentIds([])}
                                                                className={`text-xs font-semibold transition ${darkMode
                                                                    ? "text-[#91a3be] hover:text-white"
                                                                    : "text-gray-400 hover:text-red-500"
                                                                    }`}
                                                            >
                                                                Tümünü temizle
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* SEÇİLEN DEPARTMANLAR */}
                                                    {editDepartmentIds.length > 0 && (
                                                        <div className="flex flex-wrap gap-2">
                                                            {uniqueDepartments
                                                                .filter((department) =>
                                                                    editDepartmentIds.includes(department.id)
                                                                )
                                                                .map((department) => (
                                                                    <div
                                                                        key={department.id}
                                                                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${darkMode
                                                                            ? "bg-blue-500/10 border-blue-500/20 text-blue-300"
                                                                            : "bg-blue-50 border-blue-100 text-blue-700"
                                                                            }`}
                                                                    >
                                                                        <span>{department.name}</span>

                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setEditDepartmentIds((prev) =>
                                                                                    prev.filter(
                                                                                        (id) => id !== department.id
                                                                                    )
                                                                                )
                                                                            }
                                                                            className={`text-base leading-none transition ${darkMode
                                                                                ? "text-blue-300 hover:text-white"
                                                                                : "text-blue-400 hover:text-blue-700"
                                                                                }`}
                                                                            title="Departmanı kaldır"
                                                                        >
                                                                            ×
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                        </div>
                                                    )}

                                                    {/* ARAMA KUTUSU */}
                                                    <div
                                                        className="relative"
                                                        ref={departmentDropdownRef}
                                                    >
                                                        <div
                                                            className={`relative flex items-center rounded-xl border transition-all ${showDepartmentOptions
                                                                ? "ring-4 ring-blue-500/10 border-blue-500"
                                                                : darkMode
                                                                    ? "border-[#2a3b56]"
                                                                    : "border-gray-300"
                                                                } ${darkMode
                                                                    ? "bg-[#0d1728]"
                                                                    : "bg-white"
                                                                }`}
                                                        >
                                                            <svg
                                                                className={`absolute left-4 h-4 w-4 ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                                    }`}
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                                strokeWidth="2"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                                                                />
                                                            </svg>

                                                            <input
                                                                type="text"
                                                                value={departmentSearch}
                                                                onChange={(e) => {
                                                                    setDepartmentSearch(e.target.value);
                                                                    setShowDepartmentOptions(true);
                                                                }}
                                                                onFocus={() => setShowDepartmentOptions(true)}
                                                                placeholder="Departman ara veya seç..."
                                                                className={`w-full h-12 bg-transparent pl-11 pr-12 text-sm outline-none ${darkMode
                                                                    ? "text-[#e7edf6] placeholder:text-[#667a99]"
                                                                    : "text-gray-900 placeholder:text-gray-400"
                                                                    }`}
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setShowDepartmentOptions((prev) => !prev)
                                                                }
                                                                className={`absolute right-3 flex h-7 w-7 items-center justify-center rounded-lg transition ${darkMode
                                                                    ? "text-[#667a99] hover:bg-[#1b2940] hover:text-white"
                                                                    : "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                                                    }`}
                                                            >
                                                                <svg
                                                                    className={`h-4 w-4 transition-transform ${showDepartmentOptions ? "rotate-180" : ""
                                                                        }`}
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        d="m6 9 6 6 6-6"
                                                                    />
                                                                </svg>
                                                            </button>
                                                        </div>

                                                        {/* DROPDOWN */}
                                                        {showDepartmentOptions && (
                                                            <div
                                                                className={`absolute z-50 mt-2 w-full overflow-hidden rounded-xl border shadow-xl ${darkMode
                                                                    ? "bg-[#0d1728] border-[#2a3b56]"
                                                                    : "bg-white border-gray-200"
                                                                    }`}
                                                            >
                                                                <div className="max-h-80 overflow-y-auto py-1">
                                                                    {uniqueDepartments
                                                                        .filter((department) =>
                                                                            department.name
                                                                                .toLowerCase()
                                                                                .includes(
                                                                                    departmentSearch
                                                                                        .trim()
                                                                                        .toLowerCase()
                                                                                )
                                                                        )
                                                                        .map((department) => {
                                                                            const selected =
                                                                                editDepartmentIds.includes(
                                                                                    department.id
                                                                                );

                                                                            return (
                                                                                <button
                                                                                    key={department.id}
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setEditDepartmentIds(
                                                                                            (prev) =>
                                                                                                selected
                                                                                                    ? prev.filter(
                                                                                                        (id) =>
                                                                                                            id !==
                                                                                                            department.id
                                                                                                    )
                                                                                                    : [
                                                                                                        ...prev,
                                                                                                        department.id,
                                                                                                    ]
                                                                                        );

                                                                                    }}
                                                                                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${darkMode
                                                                                        ? "hover:bg-[#121d30]"
                                                                                        : "hover:bg-gray-50"
                                                                                        }`}
                                                                                >
                                                                                    <div className="flex items-center gap-3">
                                                                                        <div
                                                                                            className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${selected
                                                                                                ? "border-blue-600 bg-blue-600"
                                                                                                : darkMode
                                                                                                    ? "border-[#40526f]"
                                                                                                    : "border-gray-300"
                                                                                                }`}
                                                                                        >
                                                                                            {selected && (
                                                                                                <svg
                                                                                                    className="h-3.5 w-3.5 text-white"
                                                                                                    fill="none"
                                                                                                    viewBox="0 0 24 24"
                                                                                                    stroke="currentColor"
                                                                                                    strokeWidth="3"
                                                                                                >
                                                                                                    <path
                                                                                                        strokeLinecap="round"
                                                                                                        strokeLinejoin="round"
                                                                                                        d="m5 12 4 4L19 6"
                                                                                                    />
                                                                                                </svg>
                                                                                            )}
                                                                                        </div>

                                                                                        <span
                                                                                            className={`text-sm font-medium ${darkMode
                                                                                                ? "text-[#d7e0ed]"
                                                                                                : "text-gray-700"
                                                                                                }`}
                                                                                        >
                                                                                            {department.name}
                                                                                        </span>
                                                                                    </div>

                                                                                    {selected && (
                                                                                        <span className="text-xs font-semibold text-blue-500">
                                                                                            Seçildi
                                                                                        </span>
                                                                                    )}
                                                                                </button>
                                                                            );
                                                                        })}

                                                                    {uniqueDepartments.filter((department) =>
                                                                        department.name
                                                                            .toLowerCase()
                                                                            .includes(
                                                                                departmentSearch
                                                                                    .trim()
                                                                                    .toLowerCase()
                                                                            )
                                                                    ).length === 0 && (
                                                                            <div
                                                                                className={`px-4 py-6 text-center text-sm ${darkMode
                                                                                    ? "text-[#667a99]"
                                                                                    : "text-gray-400"
                                                                                    }`}
                                                                            >
                                                                                Departman bulunamadı.
                                                                            </div>
                                                                        )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <p
                                                        className={`text-xs ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                            }`}
                                                    >
                                                        Bir veya birden fazla departman seçebilirsin.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Etiketler */}
                                    <div
                                        className={`rounded-2xl border p-5 mt-4 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                    className={`text-xs ${darkMode
                                                        ? "text-[#667a99]"
                                                        : "text-[#91a3be]"
                                                        }`}
                                                >
                                                    Sistemi tanımlayan etiketleri güncelleyin
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">

                                            <div className="flex justify-end">
                                                {editTagIds.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditTagIds([])}
                                                        className={`text-xs font-semibold transition ${darkMode
                                                            ? "text-[#91a3be] hover:text-white"
                                                            : "text-gray-400 hover:text-red-500"
                                                            }`}
                                                    >
                                                        Tümünü temizle
                                                    </button>
                                                )}
                                            </div>

                                            {/* SEÇİLEN ETİKETLER */}
                                            {editTagIds.length > 0 && (
                                                <div className="flex flex-wrap gap-2">
                                                    {uniqueTags
                                                        .filter((tag) => editTagIds.includes(tag.id))
                                                        .map((tag) => (
                                                            <div
                                                                key={tag.id}
                                                                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${darkMode
                                                                    ? "bg-purple-500/10 border-purple-500/20 text-purple-300"
                                                                    : "bg-purple-50 border-purple-100 text-purple-700"
                                                                    }`}
                                                            >
                                                                <span>{tag.name}</span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setEditTagIds((prev) =>
                                                                            prev.filter((id) => id !== tag.id)
                                                                        )
                                                                    }
                                                                    className="text-base leading-none"
                                                                    title="Etiketi kaldır"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        ))}
                                                </div>
                                            )}

                                            {/* ETİKET ARAMA */}
                                            <div className="relative" ref={tagDropdownRef}>
                                                <div
                                                    className={`relative flex items-center rounded-xl border transition-all ${showTagSelectOptions
                                                        ? "ring-4 ring-purple-500/10 border-purple-500"
                                                        : darkMode
                                                            ? "border-[#2a3b56]"
                                                            : "border-gray-300"
                                                        } ${darkMode ? "bg-[#0d1728]" : "bg-white"}`}
                                                >
                                                    <svg
                                                        className={`absolute left-4 h-4 w-4 ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                            }`}
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                                                        />
                                                    </svg>

                                                    <input
                                                        type="text"
                                                        value={tagSearch}
                                                        onChange={(e) => {
                                                            setTagSearch(e.target.value);
                                                            setShowTagSelectOptions(true);
                                                        }}
                                                        onFocus={() => setShowTagSelectOptions(true)}
                                                        placeholder="Etiket ara veya seç..."
                                                        className={`w-full h-12 bg-transparent pl-11 pr-12 text-sm outline-none ${darkMode
                                                            ? "text-[#e7edf6] placeholder:text-[#667a99]"
                                                            : "text-gray-900 placeholder:text-gray-400"
                                                            }`}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowTagSelectOptions((prev) => !prev)
                                                        }
                                                        className={`absolute right-3 flex h-7 w-7 items-center justify-center rounded-lg ${darkMode
                                                            ? "text-[#667a99] hover:bg-[#1b2940]"
                                                            : "text-gray-400 hover:bg-gray-100"
                                                            }`}
                                                    >
                                                        <svg
                                                            className={`h-4 w-4 transition-transform ${showTagSelectOptions ? "rotate-180" : ""
                                                                }`}
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="m6 9 6 6 6-6"
                                                            />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* ETİKET LİSTESİ */}
                                                {showTagSelectOptions && (
                                                    <div
                                                        className={`absolute z-50 mt-2 w-full overflow-hidden rounded-xl border shadow-xl ${darkMode
                                                            ? "bg-[#0d1728] border-[#2a3b56]"
                                                            : "bg-white border-gray-200"
                                                            }`}
                                                    >
                                                        <div className="max-h-80 overflow-y-auto py-1">
                                                            {uniqueTags
                                                                .filter((tag) =>
                                                                    tag.name
                                                                        .toLowerCase()
                                                                        .includes(tagSearch.trim().toLowerCase())
                                                                )
                                                                .map((tag) => {
                                                                    const selected = editTagIds.includes(tag.id);

                                                                    return (
                                                                        <button
                                                                            key={tag.id}
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setEditTagIds((prev) =>
                                                                                    selected
                                                                                        ? prev.filter(
                                                                                            (id) => id !== tag.id
                                                                                        )
                                                                                        : [...prev, tag.id]
                                                                                )
                                                                            }
                                                                            className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${darkMode
                                                                                ? "hover:bg-[#121d30]"
                                                                                : "hover:bg-gray-50"
                                                                                }`}
                                                                        >
                                                                            <div className="flex items-center gap-3">
                                                                                <div
                                                                                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${selected
                                                                                        ? "border-purple-600 bg-purple-600"
                                                                                        : darkMode
                                                                                            ? "border-[#40526f]"
                                                                                            : "border-gray-300"
                                                                                        }`}
                                                                                >
                                                                                    {selected && (
                                                                                        <svg
                                                                                            className="h-3.5 w-3.5 text-white"
                                                                                            fill="none"
                                                                                            viewBox="0 0 24 24"
                                                                                            stroke="currentColor"
                                                                                            strokeWidth="3"
                                                                                        >
                                                                                            <path
                                                                                                strokeLinecap="round"
                                                                                                strokeLinejoin="round"
                                                                                                d="m5 12 4 4L19 6"
                                                                                            />
                                                                                        </svg>
                                                                                    )}
                                                                                </div>

                                                                                <span>{tag.name}</span>
                                                                            </div>

                                                                            {selected && (
                                                                                <span className="text-xs font-semibold text-purple-500">
                                                                                    Seçildi
                                                                                </span>
                                                                            )}
                                                                        </button>
                                                                    );
                                                                })}

                                                            {uniqueTags.filter((tag) =>
                                                                tag.name
                                                                    .toLowerCase()
                                                                    .includes(tagSearch.trim().toLowerCase())
                                                            ).length === 0 && (
                                                                    <div
                                                                        className={`px-4 py-6 text-center text-sm ${darkMode
                                                                            ? "text-[#667a99]"
                                                                            : "text-gray-400"
                                                                            }`}
                                                                    >
                                                                        Etiket bulunamadı.
                                                                    </div>
                                                                )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <p
                                                className={`text-xs ${darkMode ? "text-[#667a99]" : "text-gray-400"
                                                    }`}
                                            >
                                                Bir veya birden fazla etiket seçebilirsin.
                                            </p>
                                        </div>
                                    </div>


                                    {/* Ortam Bağlantıları */}
                                    <div
                                        className={`rounded-2xl border p-5 mt-4 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                    className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                        }`}
                                                >
                                                    Geliştirme, test ve canlı ortam adreslerini güncelleyin
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-4">

                                            {/* DEVELOPMENT */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-blue-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Development
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    placeholder="https://dev.example.com"
                                                    value={editDevUrl}
                                                    onChange={(e) => setEditDevUrl(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 ${darkMode
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            {/* TEST */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-amber-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Test
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    placeholder="https://test.example.com"
                                                    value={editTestUrl}
                                                    onChange={(e) => setEditTestUrl(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 ${darkMode
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                            {/* PRODUCTION */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />

                                                    <label
                                                        className={`text-xs font-semibold ${darkMode ? "text-[#c3cee0]" : "text-gray-600"
                                                            }`}
                                                    >
                                                        Production <span className="text-red-500">*</span>
                                                    </label>
                                                </div>

                                                <input
                                                    type="url"
                                                    required
                                                    placeholder="https://example.com"
                                                    value={editProdUrl}
                                                    onChange={(e) => setEditProdUrl(e.target.value)}
                                                    className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-all focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 ${darkMode
                                                        ? "bg-[#0d1728] text-[#e7edf6] border-[#2a3b56] placeholder-[#667a99]"
                                                        : "bg-white text-gray-900 border-gray-300 placeholder-gray-400"
                                                        }`}
                                                />
                                            </div>

                                        </div>
                                    </div>

                                    {/* Kart Rengi */}
                                    <div
                                        className={`rounded-2xl border p-5 mt-4 ${darkMode
                                            ? "bg-[#152238] border-[#263650]"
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
                                                        className={`text-xs ${darkMode ? "text-[#667a99]" : "text-[#91a3be]"
                                                            }`}
                                                    >
                                                        Sistemin vurgu rengini güncelleyin
                                                    </p>
                                                </div>
                                            </div>

                                            <div
                                                className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${darkMode
                                                    ? "bg-[#162238] border-[#30415e] text-[#c3cee0]"
                                                    : "bg-white border-gray-200 text-gray-600"
                                                    }`}
                                            >
                                                <span
                                                    className="w-3 h-3 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            editColor === "Blue"
                                                                ? "#3b82f6"
                                                                : editColor === "Green"
                                                                    ? "#22c55e"
                                                                    : editColor === "Purple"
                                                                        ? "#a855f7"
                                                                        : editColor === "Red"
                                                                            ? "#ef4444"
                                                                            : editColor === "Orange"
                                                                                ? "#f97316"
                                                                                : editColor === "Pink"
                                                                                    ? "#ec4899"
                                                                                    : editColor === "Cyan"
                                                                                        ? "#06b6d4"
                                                                                        : editColor === "Indigo"
                                                                                            ? "#6366f1"
                                                                                            : editColor === "Teal"
                                                                                                ? "#14b8a6"
                                                                                                : "#64748b",
                                                    }}
                                                />

                                                <span className="text-xs font-semibold">
                                                    {editColor.startsWith("#") && editColor !== "#64748b"
                                                        ? "Özel Renk"
                                                        : editColor === "Blue"
                                                            ? "Mavi"
                                                            : editColor === "Green"
                                                                ? "Yeşil"
                                                                : editColor === "Purple"
                                                                    ? "Mor"
                                                                    : editColor === "Red"
                                                                        ? "Kırmızı"
                                                                        : editColor === "Orange"
                                                                            ? "Turuncu"
                                                                            : "Gri"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            {[
                                                ["Blue", "bg-blue-500", "ring-blue-500/20"],
                                                ["Green", "bg-green-500", "ring-green-500/20"],
                                                ["Purple", "bg-purple-500", "ring-purple-500/20"],
                                                ["Red", "bg-red-500", "ring-red-500/20"],
                                                ["Orange", "bg-orange-500", "ring-orange-500/20"],
                                                ["#64748b", "bg-slate-500", "ring-slate-500/20"],
                                            ].map(([value, bg, ring]) => (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() => setEditColor(value)}
                                                    className={`relative w-11 h-11 rounded-xl ${bg} transition-all duration-200 hover:scale-105 ${editColor === value
                                                        ? `ring-4 ${ring} scale-105`
                                                        : "opacity-70 hover:opacity-100"
                                                        }`}
                                                >
                                                    {editColor === value && (
                                                        <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                                                            ✓
                                                        </span>
                                                    )}
                                                </button>
                                            ))}
                                            <button
                                                type="button"
                                                title="Özel renk seç"
                                                aria-label="Sistem için özel renk seç"
                                                onClick={() => openColorPicker("edit", editColor)}
                                                className={`relative w-11 h-11 rounded-xl cursor-pointer transition-all duration-200 hover:scale-105 overflow-hidden border border-gray-300 ${editColor.startsWith("#") && editColor !== "#64748b"
                                                    ? "ring-4 ring-blue-500/30 scale-105"
                                                    : "opacity-80 hover:opacity-100"
                                                    }`}
                                                style={{
                                                    background:
                                                        "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
                                                }}
                                            >
                                                <span className="absolute inset-0 flex items-center justify-center">
                                                    <span className="w-5 h-5 rounded-full bg-white text-gray-700 flex items-center justify-center text-sm font-bold shadow">
                                                        {editColor.startsWith("#") && editColor !== "#64748b" ? "✓" : "+"}
                                                    </span>
                                                </span>
                                            </button>

                                        </div>
                                    </div>

                                    <div
                                        className={`flex items-center justify-end gap-3 mt-6 pt-5 border-t ${darkMode ? "border-[#25344d]" : "border-gray-200"
                                            }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setShowEditForm(false)}
                                            className={`h-11 px-5 rounded-xl border text-sm font-semibold transition-all ${darkMode
                                                ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-[#1b2940]"
                                                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                                                }`}
                                        >
                                            İptal
                                        </button>

                                        <button
                                            type="button"
                                            onClick={updateSystem}
                                            disabled={updatingSystem}
                                            className={`h-11 px-6 rounded-xl text-white text-sm font-semibold transition-all
        ${updatingSystem
                                                    ? "bg-blue-500/70 cursor-not-allowed"
                                                    : "bg-blue-600 hover:bg-blue-500 active:scale-[0.98]"
                                                }
    `}
                                        >
                                            {updatingSystem ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                                    Güncelleniyor...
                                                </span>
                                            ) : (
                                                "Güncelle"
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {showColorPicker && (
                        <div
                            className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                            onMouseDown={(event) => {
                                if (event.target === event.currentTarget) {
                                    setShowColorPicker(false);
                                }
                            }}
                        >
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="color-picker-title"
                                className={`w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden ${darkMode
                                    ? "bg-[#111c2f] border-[#263650] text-[#e7edf6]"
                                    : "bg-white border-gray-200 text-gray-900"
                                    }`}
                            >
                                <div
                                    className="h-2"
                                    style={{ backgroundColor: tempColor }}
                                />

                                <div className="p-6">
                                    <div className="flex items-start justify-between gap-4 mb-5">
                                        <div>
                                            <h2 id="color-picker-title" className="text-xl font-bold">
                                                Özel Renk Seç
                                            </h2>
                                            <p className={`text-sm mt-1 ${darkMode ? "text-[#8295b1]" : "text-gray-500"}`}>
                                                Renk alanından seçim yapın veya geçerli bir HEX kodu girin.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            aria-label="Renk seçiciyi kapat"
                                            onClick={() => setShowColorPicker(false)}
                                            className={`w-9 h-9 shrink-0 rounded-xl text-xl flex items-center justify-center transition-colors ${darkMode
                                                ? "hover:bg-[#1b2940] text-[#8295b1]"
                                                : "hover:bg-gray-100 text-gray-500"
                                                }`}
                                        >
                                            ×
                                        </button>
                                    </div>

                                    <div
                                        className={`relative h-32 rounded-2xl border overflow-hidden ${darkMode ? "border-[#30415e]" : "border-gray-200"}`}
                                        style={{ backgroundColor: tempColor }}
                                    >
                                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-2.5 bg-black/30 backdrop-blur-sm text-white">
                                            <span className="text-xs font-semibold">Renk önizlemesi</span>
                                            <span className="text-xs font-mono font-bold tracking-wide">{tempColor.toUpperCase()}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-[72px_1fr] gap-4 mt-5 items-start">
                                        <label className="block">
                                            <span className={`block text-xs font-semibold mb-2 ${darkMode ? "text-[#8295b1]" : "text-gray-500"}`}>
                                                Seçici
                                            </span>
                                            <input
                                                type="color"
                                                aria-label="Renk paletinden seçim yap"
                                                value={tempColor}
                                                onChange={(event) => {
                                                    const value = event.target.value;
                                                    setTempColor(value);
                                                    setTempColorInput(value.toUpperCase());
                                                }}
                                                className={`w-[72px] h-12 p-1 cursor-pointer rounded-xl border ${darkMode
                                                    ? "bg-[#0d1728] border-[#2a3b56]"
                                                    : "bg-white border-gray-300"
                                                    }`}
                                            />
                                        </label>

                                        <label className="block min-w-0">
                                            <span className={`block text-xs font-semibold mb-2 ${darkMode ? "text-[#8295b1]" : "text-gray-500"}`}>
                                                HEX kodu
                                            </span>
                                            <input
                                                type="text"
                                                value={tempColorInput}
                                                maxLength={7}
                                                spellCheck="false"
                                                aria-invalid={!isTempColorValid}
                                                onChange={(event) => {
                                                    let value = event.target.value.trim().toUpperCase();

                                                    if (!value.startsWith("#")) value = `#${value}`;

                                                    if (/^#[0-9A-F]{0,6}$/.test(value)) {
                                                        setTempColorInput(value);
                                                        if (/^#[0-9A-F]{6}$/.test(value)) {
                                                            setTempColor(value.toLowerCase());
                                                        }
                                                    }
                                                }}
                                                className={`w-full h-12 px-4 rounded-xl border font-mono text-sm font-semibold outline-none transition-all focus:ring-4 ${!isTempColorValid
                                                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                                                    : darkMode
                                                        ? "bg-[#0d1728] border-[#2a3b56] text-[#e7edf6] focus:border-blue-500 focus:ring-blue-500/10"
                                                        : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/10"
                                                    }`}
                                            />
                                            <span className={`block min-h-5 mt-1.5 text-xs ${isTempColorValid
                                                ? darkMode ? "text-[#667a99]" : "text-gray-400"
                                                : "text-red-500"
                                                }`}>
                                                {isTempColorValid ? "Örnek: #3B82F6" : "6 haneli geçerli bir HEX kodu girin."}
                                            </span>
                                        </label>
                                    </div>

                                    <div className={`flex flex-col-reverse gap-3 mt-6 pt-5 border-t sm:flex-row sm:items-center ${darkMode ? "border-[#25344d]" : "border-gray-200"}`}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTempColor("#3b82f6");
                                                setTempColorInput("#3B82F6");
                                            }}
                                            className={`h-11 px-4 rounded-xl border text-sm font-semibold transition-all sm:mr-auto ${darkMode
                                                ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-[#1b2940]"
                                                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                                                }`}
                                        >
                                            Maviye dön
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setShowColorPicker(false)}
                                            className={`h-11 px-5 rounded-xl border text-sm font-semibold transition-all ${darkMode
                                                ? "bg-[#162238] border-[#30415e] text-[#c3cee0] hover:bg-[#1b2940]"
                                                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                                                }`}
                                        >
                                            İptal
                                        </button>

                                        <button
                                            type="button"
                                            disabled={!isTempColorValid}
                                            onClick={() => {
                                                const selectedColor = tempColorInput.toLowerCase();

                                                if (colorPickerTarget === "new") {
                                                    setNewColor(selectedColor);
                                                } else {
                                                    setEditColor(selectedColor);
                                                }

                                                setShowColorPicker(false);
                                            }}
                                            className={`h-11 px-6 rounded-xl text-white text-sm font-semibold transition-all ${isTempColorValid
                                                ? "bg-blue-600 hover:bg-blue-500 active:scale-[0.98]"
                                                : "bg-blue-400/60 cursor-not-allowed"
                                                }`}
                                        >
                                            Rengi uygula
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
