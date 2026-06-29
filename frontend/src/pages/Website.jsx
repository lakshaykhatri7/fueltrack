import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Car,
  CheckCircle2,
  ChevronRight,
  Database,
  Droplets,
  Fuel,
  Gauge,
  History,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { api as request } from "../api";

const SESSION_KEY = "fueltrack_v3_session";

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    return session?.access_token && session?.user ? session : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(readSession);

  const authenticate = (data) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    setSession(data);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  };

  if (!session) return <LoginPage onAuthenticated={authenticate} />;
  return session.user.role === "admin" ? (
    <AdminDashboard session={session} onLogout={logout} />
  ) : (
    <UserDashboard session={session} onLogout={logout} />
  );
}

function LoginPage({ onAuthenticated }) {
  const [role, setRole] = useState("user");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const chooseRole = (nextRole) => {
    setRole(nextRole);
    setError("");
    setForm(
      nextRole === "admin"
        ? { name: "", email: "admin@example.com", password: "Admin@123" }
        : { name: "", email: "", password: "" },
    );
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      if (data.user.role !== role) {
        throw new Error(
          role === "admin"
            ? "This account does not have administrator access."
            : "Please use the Admin Login option for this account.",
        );
      }
      onAuthenticated(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <header className="public-header">
        <Brand />
        <div className="header-trust">
          <ShieldCheck size={16} />
          Secure vehicle management
        </div>
      </header>

      <main className="login-main">
        <section className="login-intro">
          <span className="eyebrow">Vehicle & fuel management</span>
          <h1>Track every vehicle. Record every refill.</h1>
          <p>
            A simple and secure platform for vehicle owners to record fuel
            usage, with complete operational visibility for administrators.
          </p>
          <div className="feature-list">
            <Feature icon={<Search />} title="Instant vehicle lookup" text="Fetch vehicle information using its registration number." />
            <Feature icon={<Fuel />} title="Simple fuel recording" text="Enter fuel quantity in litres and save it securely." />
            <Feature icon={<BarChart3 />} title="Complete administration" text="View every user, vehicle and fuel transaction." />
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-heading">
            <span>Welcome to FuelTrack</span>
            <h2>Sign in to your account</h2>
            <p>Select how you want to access the platform.</p>
          </div>

          <div className="role-picker">
            <button className={role === "user" ? "active" : ""} onClick={() => chooseRole("user")}>
              <span className="role-icon"><User /></span>
              <span><strong>User Login</strong><small>Vehicle owners</small></span>
              {role === "user" && <CheckCircle2 className="selected-check" />}
            </button>
            <button className={role === "admin" ? "active" : ""} onClick={() => chooseRole("admin")}>
              <span className="role-icon admin"><ShieldCheck /></span>
              <span><strong>Admin Login</strong><small>Full system access</small></span>
              {role === "admin" && <CheckCircle2 className="selected-check" />}
            </button>
          </div>

          <form className="login-form" onSubmit={submit}>
            <FormField label="Email address">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                required
              />
            </FormField>
            <FormField label="Password">
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter your password"
                minLength={6}
                required
              />
            </FormField>
            {error && <Alert type="error">{error}</Alert>}
            <button className="primary-button login-submit" disabled={loading}>
              {loading ? <LoaderCircle className="spin" /> : role === "admin" ? <ShieldCheck /> : <ArrowRight />}
              {loading ? "Signing in..." : `Continue as ${role === "admin" ? "administrator" : "user"}`}
            </button>
          </form>

          {role === "admin" && (
            <div className="demo-credentials">
              <strong>Demo administrator</strong>
              <span>admin@example.com</span>
              <span>Password: Admin@123</span>
            </div>
          )}
        </section>
      </main>
      <footer className="public-footer">© 2026 FuelTrack. Vehicle data shown through the demo lookup service.</footer>
    </div>
  );
}

function Feature({ icon, title, text }) {
  return (
    <div className="feature">
      <span>{icon}</span>
      <div><strong>{title}</strong><p>{text}</p></div>
    </div>
  );
}

function Brand() {
  return (
    <div className="brand">
      <span><Gauge /></span>
      <div><strong>FuelTrack</strong><small>Vehicle Management</small></div>
    </div>
  );
}

function FormField({ label, children }) {
  return <label className="form-field"><span>{label}</span>{children}</label>;
}

function Alert({ type = "success", children }) {
  return <div className={`alert ${type}`}>{type === "success" && <CheckCircle2 />}{children}</div>;
}

function DashboardLayout({
  user,
  admin,
  activePage,
  onNavigate,
  onLogout,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = (page) => {
    onNavigate(page);
    setMenuOpen(false);
  };
  return (
    <div className="dashboard-layout">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="sidebar-brand-row">
          <Brand />
          <button className="close-menu" onClick={() => setMenuOpen(false)}><X /></button>
        </div>
        <nav>
          <span className="nav-title">Workspace</span>
          <button
            className={activePage === (admin ? "overview" : "entry") ? "active" : ""}
            onClick={() => navigate(admin ? "overview" : "entry")}
          >
            <LayoutDashboard /> {admin ? "Overview" : "Fuel entry"}
          </button>
          {admin && (
            <>
              <button className={activePage === "users" ? "active" : ""} onClick={() => navigate("users")}><Users /> Users</button>
              <button className={activePage === "vehicles" ? "active" : ""} onClick={() => navigate("vehicles")}><Car /> Vehicles</button>
              <button className={activePage === "fuel" ? "active" : ""} onClick={() => navigate("fuel")}><Fuel /> Fuel records</button>
            </>
          )}
          {!admin && (
            <button className={activePage === "history" ? "active" : ""} onClick={() => navigate("history")}>
              <History /> My history
            </button>
          )}
        </nav>
        <div className="sidebar-account">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div><strong>{user.name}</strong><small>{admin ? "Administrator" : user.email}</small></div>
          <button title="Sign out" onClick={onLogout}><LogOut /></button>
        </div>
      </aside>
      {menuOpen && <button className="menu-overlay" onClick={() => setMenuOpen(false)} />}
      <main className="dashboard-main">
        <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu /></button>
        {children}
      </main>
    </div>
  );
}

function UserDashboard({ session, onLogout }) {
  const { user, access_token: token } = session;
  const [registration, setRegistration] = useState("");
  const [vehicle, setVehicle] = useState(null);
  const [savedVehicle, setSavedVehicle] = useState(null);
  const [litres, setLitres] = useState("");
  const [logs, setLogs] = useState([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState(null);
  const [activePage, setActivePage] = useState("entry");

  useEffect(() => {
    request("/fuel-logs", {}, token).then(setLogs).catch(() => {});
  }, []);

  const fetchVehicle = async (event) => {
    event.preventDefault();
    setBusy("lookup");
    setMessage(null);
    setVehicle(null);
    setSavedVehicle(null);
    try {
      const details = await request(
        `/vehicles/lookup/${encodeURIComponent(registration)}`,
        {},
        token,
      );
      const payload = { ...details };
      delete payload.source;
      const saved = await request(
        "/vehicles",
        { method: "POST", body: JSON.stringify(payload) },
        token,
      );
      setVehicle(details);
      setSavedVehicle(saved);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy("");
    }
  };

  const recordFuel = async (event) => {
    event.preventDefault();
    setBusy("fuel");
    setMessage(null);
    try {
      const saved = await request(
        "/fuel-logs",
        {
          method: "POST",
          body: JSON.stringify({
            vehicle_id: savedVehicle.id,
            fuel_type: savedVehicle.fuel_type,
            litres: Number(litres),
            price_per_litre: null,
            odometer_km: null,
            station_name: null,
          }),
        },
        token,
      );
      setLogs((items) => [saved, ...items]);
      setLitres("");
      setMessage({ type: "success", text: `${saved.litres.toFixed(2)} litres recorded successfully.` });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy("");
    }
  };

  return (
    <DashboardLayout
      user={user}
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={onLogout}
    >
      <DashboardHeader
        title={activePage === "history" ? "My fuel history" : `Welcome, ${user.name.split(" ")[0]}`}
        text={
          activePage === "history"
            ? "Review every fuel quantity you have recorded."
            : "Enter your vehicle number, confirm its details and record the fuel quantity."
        }
      />
      {message && <Alert type={message.type}>{message.text}</Alert>}

      {activePage === "entry" ? (
      <section className="user-workflow-card">
        <div className="workflow-progress">
          <Step number="1" title="Vehicle number" active />
          <span />
          <Step number="2" title="Vehicle details" active={Boolean(vehicle)} />
          <span />
          <Step number="3" title="Fuel quantity" active={Boolean(savedVehicle)} />
        </div>

        <div className="user-form-grid">
          <div className="workflow-section">
            <div className="section-heading">
              <span className="heading-icon"><Search /></span>
              <div><h2>Find your vehicle</h2><p>Enter the registration number shown on the number plate.</p></div>
            </div>
            <form className="registration-form" onSubmit={fetchVehicle}>
              <FormField label="Vehicle registration number">
                <input
                  className="registration-input"
                  value={registration}
                  onChange={(e) => setRegistration(e.target.value.toUpperCase())}
                  placeholder="Example: DL01AB1234"
                  minLength={6}
                  required
                />
              </FormField>
              <button className="primary-button" disabled={busy === "lookup"}>
                {busy === "lookup" ? <LoaderCircle className="spin" /> : <Search />}
                Fetch vehicle details
              </button>
            </form>
          </div>

          <div className={`workflow-section details-section ${!vehicle ? "disabled-section" : ""}`}>
            <div className="section-heading">
              <span className="heading-icon green"><Car /></span>
              <div><h2>Vehicle details</h2><p>Information returned by the demo Vahan service.</p></div>
            </div>
            {vehicle ? (
              <div className="vehicle-information">
                <div className="vehicle-title">
                  <span><Car /></span>
                  <div><strong>{vehicle.maker} {vehicle.model}</strong><small>{vehicle.registration_number}</small></div>
                  <b>Verified</b>
                </div>
                <div className="details-grid">
                  <Detail label="Fuel type" value={vehicle.fuel_type} />
                  <Detail label="Colour" value={vehicle.color} />
                  <Detail label="Registration date" value={vehicle.registration_date} />
                  <Detail label="Vehicle class" value={vehicle.vehicle_class} />
                </div>
              </div>
            ) : (
              <EmptyState icon={<Car />} text="Vehicle details will appear after lookup." />
            )}
          </div>

          <div className={`workflow-section fuel-entry-section ${!savedVehicle ? "disabled-section" : ""}`}>
            <div className="section-heading">
              <span className="heading-icon orange"><Fuel /></span>
              <div><h2>Enter fuel quantity</h2><p>Record the amount filled at the petrol pump.</p></div>
            </div>
            {savedVehicle ? (
              <form className="litres-form" onSubmit={recordFuel}>
                <FormField label="Fuel filled (litres)">
                  <div className="litres-input">
                    <input
                      type="number"
                      min="0.1"
                      max="500"
                      step="0.01"
                      value={litres}
                      onChange={(e) => setLitres(e.target.value)}
                      placeholder="Enter quantity"
                      required
                    />
                    <span>Litres</span>
                  </div>
                </FormField>
                <div className="fuel-summary">
                  <span>Vehicle</span>
                  <strong>{savedVehicle.registration_number}</strong>
                  <span>Fuel type</span>
                  <strong>{savedVehicle.fuel_type}</strong>
                </div>
                <button className="primary-button save-fuel-button" disabled={busy === "fuel"}>
                  {busy === "fuel" ? <LoaderCircle className="spin" /> : <Fuel />}
                  Save fuel entry
                </button>
              </form>
            ) : (
              <EmptyState icon={<Fuel />} text="Fetch a vehicle before entering fuel quantity." />
            )}
          </div>
        </div>
      </section>
      ) : (
      <section className="content-card recent-card">
        <div className="card-header">
          <div><h2>All fuel entries</h2><p>Complete history for your account.</p></div>
          <span className="record-count">{logs.length} records</span>
        </div>
        <FuelTable rows={logs} userView />
      </section>
      )}
    </DashboardLayout>
  );
}

function Step({ number, title, active }) {
  return <div className={active ? "active" : ""}><b>{active ? <CheckCircle2 /> : number}</b><span>{title}</span></div>;
}

function Detail({ label, value }) {
  return <div><span>{label}</span><strong>{value}</strong></div>;
}

function EmptyState({ icon, text }) {
  return <div className="empty-state"><span>{icon}</span><p>{text}</p></div>;
}

function AdminDashboard({ session, onLogout }) {
  const { user, access_token: token } = session;
  const [data, setData] = useState(null);
  const [activePage, setActivePage] = useState("overview");
  const [error, setError] = useState("");
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "" });
  const [creatingUser, setCreatingUser] = useState(false);
  const [success, setSuccess] = useState("");

  const loadData = () => {
    request("/admin/overview", {}, token).then(setData).catch((err) => setError(err.message));
  };

  useEffect(() => {
    loadData();
  }, []);

  const createUserAccount = async (event) => {
    event.preventDefault();
    setCreatingUser(true);
    setError("");
    setSuccess("");
    try {
      await request("/admin/users", {
        method: "POST",
        body: JSON.stringify(newUser),
      }, token);
      setSuccess(`Account created for ${newUser.email}`);
      setNewUser({ name: "", email: "", password: "" });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingUser(false);
    }
  };

  return (
    <DashboardLayout
      user={user}
      admin
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={onLogout}
    >
      <DashboardHeader
        title={
          activePage === "overview"
            ? "Administration dashboard"
            : activePage === "users"
              ? "User accounts"
              : activePage === "vehicles"
                ? "Registered vehicles"
                : "Fuel records"
        }
        text={
          activePage === "overview"
            ? "Complete visibility across users, vehicles and fuel activity."
            : `Review all ${activePage} stored in the platform.`
        }
        right={<span className="admin-access"><ShieldCheck /> Administrator access</span>}
      />
      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert>{success}</Alert>}
      {!data ? (
        <div className="loading-page"><LoaderCircle className="spin" /> Loading dashboard...</div>
      ) : (
        <>
          {activePage === "overview" && (
          <>
          <section className="metric-grid">
            <Metric icon={<Users />} label="Registered users" value={data.stats.users} color="blue" />
            <Metric icon={<Car />} label="Total vehicles" value={data.stats.vehicles} color="green" />
            <Metric icon={<Fuel />} label="Fuel entries" value={data.stats.entries} color="orange" />
            <Metric icon={<Droplets />} label="Fuel recorded" value={`${data.stats.litres.toFixed(1)} L`} color="purple" />
          </section>

          <section className="admin-banner">
            <span><Database /></span>
            <div><strong>System operational</strong><p>All platform data is available and the database is connected.</p></div>
            <b><i /> Live</b>
          </section>
          <section className="content-card overview-latest">
            <div className="card-header">
              <div><h2>Latest fuel activity</h2><p>The five most recent platform entries.</p></div>
              <button className="text-button" onClick={() => setActivePage("fuel")}>View all <ChevronRight /></button>
            </div>
            <FuelTable rows={data.fuel_logs.slice(0, 5)} />
          </section>
          </>
          )}

          {activePage !== "overview" && (
          <section className="content-card admin-content">
            <div className="card-header admin-page-header">
              <div>
                <h2>{activePage === "fuel" ? "All fuel records" : activePage === "vehicles" ? "All vehicles" : "All users"}</h2>
                <p>Data stored in the connected database.</p>
              </div>
              <span className="record-count">
                {activePage === "fuel" ? data.fuel_logs.length : activePage === "vehicles" ? data.vehicles.length : data.users.length} records
              </span>
            </div>
            {activePage === "fuel" && <FuelTable rows={data.fuel_logs} />}
            {activePage === "vehicles" && <VehicleTable rows={data.vehicles} />}
            {activePage === "users" && (
              <>
                <form className="admin-create-user" onSubmit={createUserAccount}>
                  <input value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="User name" required />
                  <input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="User email" required />
                  <input type="password" minLength="6" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} placeholder="Temporary password" required />
                  <button className="primary-button" disabled={creatingUser}>{creatingUser ? "Creating..." : "Create user"}</button>
                </form>
                <UserTable rows={data.users} />
              </>
            )}
          </section>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

function DashboardHeader({ title, text, right }) {
  return <header className="dashboard-header"><div><h1>{title}</h1><p>{text}</p></div>{right}</header>;
}

function Metric({ icon, label, value, color }) {
  return <article className="metric-card"><span className={color}>{icon}</span><div><p>{label}</p><strong>{value}</strong></div></article>;
}

function FuelTable({ rows, userView = false }) {
  if (!rows.length) return <TableEmpty text="No fuel entries have been recorded yet." />;
  return (
    <div className="table-container">
      <table>
        <thead><tr>{!userView && <th>User</th>}<th>Vehicle</th><th>Date</th><th>Fuel type</th><th>Quantity</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {!userView && <td><strong>{row.user_name}</strong></td>}
              <td><strong>{row.registration_number}</strong><small>{row.vehicle_name}</small></td>
              <td>{formatDate(row.filled_at)}</td>
              <td><span className="status-pill">{row.fuel_type}</span></td>
              <td><strong>{row.litres.toFixed(2)} L</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VehicleTable({ rows }) {
  if (!rows.length) return <TableEmpty text="No vehicles are registered yet." />;
  return (
    <div className="table-container">
      <table><thead><tr><th>Registration</th><th>Vehicle</th><th>Owner</th><th>Fuel</th><th>Colour</th><th>Registered</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id}><td><strong>{row.registration_number}</strong></td><td>{row.maker} {row.model}</td><td>{row.owner_name}</td><td><span className="status-pill">{row.fuel_type}</span></td><td>{row.color}</td><td>{row.registration_date}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function UserTable({ rows }) {
  if (!rows.length) return <TableEmpty text="No user accounts are available." />;
  return (
    <div className="table-container">
      <table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id}><td><strong>{row.name}</strong></td><td>{row.email}</td><td><span className={`role-pill ${row.role}`}>{row.role}</span></td><td>{formatDate(row.created_at)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function TableEmpty({ text }) {
  return <div className="table-empty"><Database /><strong>No data available</strong><p>{text}</p></div>;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
