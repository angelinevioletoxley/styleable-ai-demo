import { useEffect, useState } from "react";
import {
  LayoutDashboard, Shirt, Sparkles, ShoppingBag, Search, Bell,
  Plus, ArrowUpRight, Heart, Menu, Trash2, RefreshCw
} from "lucide-react";
import "./App.css";

const API = "http://localhost:5000";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Virtual Try-On", icon: Sparkles },
  { name: "Outfit Ideas", icon: Shirt },
  { name: "My Wardrobe", icon: ShoppingBag },
];

const outfits = [
  { name: "Casual Minimalist", category: "Everyday style", color: "#dce5d5", score: "98%" },
  { name: "Modern Chic", category: "Smart casual", color: "#eadbd2", score: "95%" },
  { name: "Soft Elegance", category: "Elegant style", color: "#e8dfef", score: "92%" },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [wardrobe, setWardrobe] = useState([]);
  const [wardrobeLoading, setWardrobeLoading] = useState(false);
  const [wardrobeError, setWardrobeError] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemCategory, setItemCategory] = useState("tops");
  const [itemImage, setItemImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function loadWardrobe() {
    setWardrobeLoading(true);
    setWardrobeError("");

    try {
      const response = await fetch(`${API}/api/wardrobe`);
      if (!response.ok) throw new Error("Could not load wardrobe.");
      const data = await response.json();
      setWardrobe(Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : []);
    } catch (error) {
      setWardrobeError(error.message + " Check that the backend is running.");
    } finally {
      setWardrobeLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "My Wardrobe") loadWardrobe();
  }, [activePage]);

  async function addWardrobeItem(event) {
    event.preventDefault();

    if (!itemName.trim() || !itemImage) {
      setWardrobeError("Please enter a clothing name and select an image.");
      return;
    }

    const formData = new FormData();
    formData.append("name", itemName.trim());
    formData.append("category", itemCategory);
    formData.append("image", itemImage);

    setUploading(true);
    setWardrobeError("");

    try {
      const response = await fetch(`${API}/api/wardrobe`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Upload failed.");

      setItemName("");
      setItemCategory("tops");
      setItemImage(null);
      event.target.reset();
      await loadWardrobe();
    } catch (error) {
      setWardrobeError(error.message);
    } finally {
      setUploading(false);
    }
  }

  async function deleteWardrobeItem(id) {
    if (!window.confirm("Delete this wardrobe item?")) return;

    try {
      const response = await fetch(`${API}/api/wardrobe/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Delete failed.");
      setWardrobe((items) => items.filter((item) => item.id !== id));
    } catch (error) {
      setWardrobeError(error.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles size={21} /></div>
          <span>styleable<span className="brand-ai">.ai</span></span>
        </div>

        <p className="nav-label">MENU</p>
        <nav>
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activePage === name ? "active" : ""}`}
              onClick={() => {
                setActivePage(name);
                setMobileMenu(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={20} />
            <strong>Your style journey</strong>
            <p>Discover new looks and express yourself.</p>
          </div>
          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <strong>Angeline</strong>
              <p>Style Explorer</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)}>
            <Menu />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> {activePage}</div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Search"><Search /></button>
            <button className="icon-button" aria-label="Notifications"><Bell /></button>
            <div className="avatar small">A</div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR PERSONAL FASHION SPACE</p>
              <h1>{activePage === "Overview" ? "Discover your style." : activePage}</h1>
              <p className="subtitle">
                {activePage === "Overview"
                  ? "A little inspiration for a more confident you."
                  : `Explore your ${activePage.toLowerCase()} workspace.`}
              </p>
            </div>
            <button className="primary-button" onClick={() => setActivePage("Virtual Try-On")}>
              <Plus size={18} /> Try a new look
            </button>
          </div>

          {activePage === "Overview" && (
            <>
              <div className="hero-card">
                <div className="hero-copy">
                  <span className="hero-tag"><Sparkles size={14} /> STYLE, REIMAGINED</span>
                  <h2>Your wardrobe.<br />Your imagination.</h2>
                  <p>Explore outfits, experiment with new looks, and make every style your own.</p>
                  <button className="hero-button" onClick={() => setActivePage("Virtual Try-On")}>
                    Explore Virtual Try-On <ArrowUpRight size={17} />
                  </button>
                </div>
                <div className="hero-decoration">
                  <div className="fashion-circle"><Shirt size={104} strokeWidth={1} /></div>
                  <span className="floating-star star-one">✳</span>
                  <span className="floating-star star-two">✦</span>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <p className="eyebrow">CURATED FOR YOU</p>
                  <h2>Outfit inspiration</h2>
                </div>
                <button className="text-button" onClick={() => setActivePage("Outfit Ideas")}>
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="outfit-grid">
                {outfits.map((outfit, index) => (
                  <article className="outfit-card" key={outfit.name}>
                    <div className="outfit-art" style={{ background: outfit.color }}>
                      <span className="outfit-number">0{index + 1}</span>
                      <Shirt size={76} strokeWidth={1} />
                      <button className="heart-button" aria-label="Save outfit">
                        <Heart size={17} />
                      </button>
                    </div>
                    <div className="outfit-info">
                      <div><h3>{outfit.name}</h3><p>{outfit.category}</p></div>
                      <span className="score">{outfit.score}</span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {activePage === "Virtual Try-On" && (
            <div className="feature-panel">
              <div className="feature-icon"><Sparkles size={30} /></div>
              <h2>Virtual Try-On</h2>
              <p>Upload a photo and get ready to explore a new look.</p>
              <label className="upload-area">
                <Plus size={28} />
                <strong>Select your photo</strong>
                <span>Image upload interface — integration in progress</span>
                <input type="file" accept="image/*" />
              </label>
              <p className="demo-notice">
                Try-on service integration is not yet verified. Your image will not be submitted here.
              </p>
            </div>
          )}

          {activePage === "Outfit Ideas" && (
            <div className="outfit-grid expanded">
              {outfits.map((outfit) => (
                <article className="outfit-card" key={outfit.name}>
                  <div className="outfit-art" style={{ background: outfit.color }}>
                    <Shirt size={80} strokeWidth={1} />
                  </div>
                  <div className="outfit-info">
                    <div><h3>{outfit.name}</h3><p>{outfit.category}</p></div>
                    <span className="score">{outfit.score}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {activePage === "My Wardrobe" && (
            <div className="wardrobe-page">
              <div className="wardrobe-heading">
                <div>
                  <h2>Your digital wardrobe</h2>
                  <p>Add and manage your clothing collection.</p>
                </div>
                <button className="text-button" onClick={loadWardrobe}>
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>

              <form className="wardrobe-form" onSubmit={addWardrobeItem}>
                <h3>Add a clothing item</h3>
                <div className="wardrobe-fields">
                  <input
                    type="text"
                    placeholder="Clothing name (e.g. White T-shirt)"
                    value={itemName}
                    onChange={(event) => setItemName(event.target.value)}
                    maxLength={120}
                    required
                  />
                  <select
                    value={itemCategory}
                    onChange={(event) => setItemCategory(event.target.value)}
                  >
                    <option value="tops">Tops</option>
                    <option value="bottoms">Bottoms</option>
                    <option value="dresses">Dresses</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="shoes">Shoes</option>
                    <option value="accessories">Accessories</option>
                  </select>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => setItemImage(event.target.files?.[0] || null)}
                    required
                  />
                </div>
                <button className="primary-button" type="submit" disabled={uploading}>
                  <Plus size={18} /> {uploading ? "Uploading..." : "Add to wardrobe"}
                </button>
              </form>

              {wardrobeError && <p className="wardrobe-error">{wardrobeError}</p>}

              {wardrobeLoading ? (
                <p className="wardrobe-message">Loading your wardrobe...</p>
              ) : wardrobe.length === 0 ? (
                <div className="wardrobe-empty">
                  <ShoppingBag size={36} />
                  <h3>Your wardrobe is waiting</h3>
                  <p>Add your first clothing item to get started.</p>
                </div>
              ) : (
                <div className="wardrobe-grid">
                  {wardrobe.map((item) => (
                    <article className="wardrobe-card" key={item.id}>
                      <img
                        src={`${API}${item.image}`}
                        alt={item.name}
                      />
                      <div className="wardrobe-card-info">
                        <div>
                          <h3>{item.name}</h3>
                          <p>{item.category}</p>
                        </div>
                        <button
                          className="wardrobe-delete"
                          onClick={() => deleteWardrobeItem(item.id)}
                          aria-label={`Delete ${item.name}`}
                          title="Delete item"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          <footer>© 2026 StyleAble AI · Style is personal.</footer>
        </section>
      </main>
    </div>
  );
}

export default App;

