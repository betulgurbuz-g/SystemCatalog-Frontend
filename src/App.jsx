import { useEffect, useState } from "react";

function App() {
    const [systems, setSystems] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [tags, setTags] = useState([]);

    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [selectedTag, setSelectedTag] = useState("");

    const [copied, setCopied] = useState(false);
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
    const [adminUsername, setAdminUsername] = useState("");
    const [adminPassword, setAdminPassword] = useState("");
    const [adminToken, setAdminToken] = useState(
        localStorage.getItem("adminToken") || ""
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

        return matchesSearch && matchesDepartment && matchesTag;
    });

    const openLink = (url) => {
        const confirmed = window.confirm("Bu bağlantıyı açmak istediğine emin misin?");

        if (confirmed) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    const copyLink = async (url) => {
        await navigator.clipboard.writeText(url);
        setCopied(true);

        setTimeout(() => {
            setCopied(false);
        }, 2000);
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
            localStorage.setItem("adminToken", data.token);

            setShowAdminLogin(false);
            setAdminUsername("");
            setAdminPassword("");
        } catch (error) {
            console.error(error);
            alert("Admin girişi yapılamadı.");
        }
    };
    const adminLogout = () => {
        setAdminToken("");
        localStorage.removeItem("adminToken");
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">

            {copied && (
                <div className="fixed top-5 right-5 bg-black text-white px-4 py-2 rounded-lg shadow-lg z-50">
                    Kopyalandı ✓
                </div>
            )}

            <h1 className="text-4xl font-bold text-center mb-8">
                System Catalog

                <div className="flex justify-end mb-4">
                    {adminToken ? (
                        <button
                            onClick={adminLogout}
                            className="px-4 py-2 bg-gray-800 text-white rounded-lg"
                        >
                            Admin Çıkış
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowAdminLogin(true)}
                            className="px-4 py-2 bg-gray-800 text-white rounded-lg"
                        >
                            Admin Girişi
                        </button>
                    )}
                </div>
                {showAdminLogin && (
                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">

                            <h2 className="text-2xl font-bold mb-5">
                                Admin Girişi
                            </h2>

                            <div className="grid gap-4">
                                <input
                                    type="text"
                                    placeholder="Kullanıcı adı"
                                    value={adminUsername}
                                    onChange={(e) => setAdminUsername(e.target.value)}
                                    className="border border-gray-300 rounded-xl px-4 py-3"
                                />

                                <input
                                    type="password"
                                    placeholder="Şifre"
                                    value={adminPassword}
                                    onChange={(e) => setAdminPassword(e.target.value)}
                                    className="border border-gray-300 rounded-xl px-4 py-3"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    onClick={() => setShowAdminLogin(false)}
                                    className="px-4 py-2 bg-gray-200 rounded-lg"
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
            </h1>
            {adminToken && !showForm && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

                    <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-7">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-2xl font-bold">
                                Yeni Site Ekle
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="text-2xl text-gray-500 hover:text-black"
                                title="Kapat"
                            >
                                ×
                            </button>
                        </div>

                        <div className="grid gap-6">

                            {/* Genel Bilgiler */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                                    GENEL BİLGİLER
                                </h3>

                                <div className="grid gap-3">
                                    <input
                                        type="text"
                                        placeholder="Sistem adı"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                    <textarea
                                        placeholder="Açıklama"
                                        value={newDescription}
                                        onChange={(e) => setNewDescription(e.target.value)}
                                        rows="3"
                                        className="border border-gray-300 rounded-xl px-4 py-3 resize-none outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                    <select
                                        value={newDepartmentId}
                                        onChange={(e) => setNewDepartmentId(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-4 py-3 bg-white"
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

                            {/* Etiket */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                                    ETİKET
                                </h3>

                                <input
                                    type="text"
                                    placeholder="Örn: API, Rapor, Veritabanı (virgülle ayır)"
                                    value={newTag}
                                    onChange={(e) => setNewTag(e.target.value)}
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Ortam Bağlantıları */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                                    ORTAM BAĞLANTILARI
                                </h3>

                                <div className="grid gap-3">
                                    <input
                                        type="url"
                                        placeholder="Development URL"
                                        value={devUrl}
                                        onChange={(e) => setDevUrl(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-4 py-3"
                                    />

                                    <input
                                        type="url"
                                        placeholder="Test URL"
                                        value={testUrl}
                                        onChange={(e) => setTestUrl(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-4 py-3"
                                    />

                                    <input
                                        type="url"
                                        placeholder="Production URL"
                                        value={prodUrl}
                                        onChange={(e) => setProdUrl(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-4 py-3"
                                    />
                                </div>
                            </div>

                            {/* Kart Rengi */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                                    KART RENGİ
                                </h3>

                                <div className="flex gap-3">

                                    <button
                                        type="button"
                                        onClick={() => setNewColor("Blue")}
                                        title="Mavi"
                                        className={`w-10 h-10 rounded-full bg-blue-500 ${newColor === "Blue" ? "ring-4 ring-blue-200" : ""
                                            }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setNewColor("Green")}
                                        title="Yeşil"
                                        className={`w-10 h-10 rounded-full bg-green-500 ${newColor === "Green" ? "ring-4 ring-green-200" : ""
                                            }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setNewColor("Purple")}
                                        title="Mor"
                                        className={`w-10 h-10 rounded-full bg-purple-500 ${newColor === "Purple" ? "ring-4 ring-purple-200" : ""
                                            }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setNewColor("Red")}
                                        title="Kırmızı"
                                        className={`w-10 h-10 rounded-full bg-red-500 ${newColor === "Red" ? "ring-4 ring-red-200" : ""
                                            }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setNewColor("Orange")}
                                        title="Turuncu"
                                        className={`w-10 h-10 rounded-full bg-orange-500 ${newColor === "Orange" ? "ring-4 ring-orange-200" : ""
                                            }`}
                                    />

                                </div>
                            </div>

                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 bg-gray-200 rounded-lg"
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

            <div className="flex justify-end gap-2 mb-4">
                <button
                    onClick={() => setViewMode("grid")}
                    title="Kare görünüm"
                    className={`w-10 h-10 flex items-center justify-center rounded-lg ${viewMode === "grid"
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-gray-300"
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
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                    </svg>
                </button>

                <button
                    onClick={() => setViewMode("list")}
                    title="Liste görünüm"
                    className={`w-10 h-10 flex items-center justify-center rounded-lg ${viewMode === "list"
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-gray-300"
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
                        <line x1="8" y1="6" x2="21" y2="6" />
                        <line x1="8" y1="12" x2="21" y2="12" />
                        <line x1="8" y1="18" x2="21" y2="18" />

                        <line x1="3" y1="6" x2="4" y2="6" />
                        <line x1="3" y1="12" x2="4" y2="12" />
                        <line x1="3" y1="18" x2="4" y2="18" />
                    </svg>
                </button>
            </div>

            <div className="max-w-5xl mx-auto mb-8 grid gap-4 md:grid-cols-3">
                <input
                    type="text"
                    placeholder="Sistem ara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="px-4 py-3 rounded-xl border border-gray-300 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="px-4 py-3 rounded-xl border border-gray-300 bg-white shadow-sm"
                >
                    <option value="">Tüm Departmanlar</option>

                    {uniqueDepartments.map((department) => (
                        <option key={department.id} value={department.id}>
                            {department.name}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    className="px-4 py-3 rounded-xl border border-gray-300 bg-white shadow-sm"
                >
                    <option value="">Tüm Etiketler</option>

                    {uniqueTags.map((tag) => (
                        <option key={tag.id} value={tag.id}>
                            {tag.name}
                        </option>
                    ))}
                </select>
            </div>

            {filteredSystems.length === 0 ? (
                <p className="text-center text-gray-500">
                    Sistem bulunamadı.
                </p>
            ) : (
                    <div
                        className={
                            viewMode === "grid"
                                ? "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                                : "flex flex-col gap-4"
                        }
                    >
                    {filteredSystems.map((system) => (
                        <div
                            key={system.id}
                            className={`rounded-xl shadow-md ${viewMode === "list"
                                    ? "p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                                    : "p-6"
                                } ${system.color === "Blue"
                                    ? "bg-blue-100"
                                    : system.color === "Green"
                                        ? "bg-green-100"
                                        : system.color === "Purple"
                                            ? "bg-purple-100"
                                            : system.color === "Red"
                                                ? "bg-red-100"
                                                : system.color === "Orange"
                                                    ? "bg-orange-100"
                                                    : "bg-white"
                                }`}
                        >
                            <div className={viewMode === "list" ? "flex-1" : ""}>
                                <h2 className="text-2xl font-semibold mb-2">
                                    {system.name}
                                </h2>

                                <p className="text-gray-600 mb-3">
                                    {system.description}
                                </p>

                                <p className="mb-2">
                                    <strong>Departman:</strong>{" "}
                                    {system.department?.name}
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {system.tags?.map((tag) => (
                                        <span
                                            key={tag.id}
                                            className="bg-gray-200 px-3 py-1 rounded-full text-sm"
                                        >
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div
                                className={
                                    viewMode === "list"
                                        ? "flex flex-wrap gap-2 md:justify-end"
                                        : "mt-4"
                                }
                            >
                                {system.links?.map((link) => (
                                    <div
                                        key={link.id}
                                        className="flex items-center gap-2"
                                    >
                                        <button
                                            onClick={() => openLink(link.url)}
                                            className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                                        >
                                            {link.environment}
                                        </button>

                                        <button
                                            onClick={() => copyLink(link.url)}
                                            title="Linki kopyala"
                                            className="w-10 h-10 flex items-center justify-center bg-gray-200 rounded-lg hover:bg-gray-300"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                className="w-5 h-5"
                                            >
                                                <rect x="9" y="9" width="13" height="13" rx="2" />
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {adminToken && !showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="fixed bottom-6 right-6 bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg"
                >
                    + Yeni Site
                </button>
            )}
        </div>
    );
}

export default App;