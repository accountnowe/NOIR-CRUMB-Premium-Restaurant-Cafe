import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import { useToast } from "../../components/Toast";
import discover2 from "../../assets/img/discover-2.jpg";

export default function AdminLoginPage() {
  const { data, login } = useStore();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const from = (location.state as { from?: string } | null)?.from ?? "/admin/dashboard";

  if (data.adminSession) return <Navigate to={from} replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) nextErrors.email = "Enter your email address.";
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    if (!(await login(email, password))) {
      notify("The email or password is incorrect.", "error");
      return;
    }
    notify("Welcome back to the management suite.");
    navigate(from, { replace: true });
  };

  return (
    <main className="admin-login">
      <section className="admin-login-visual"><img src={discover2} alt="The warmly lit Noir and Crumb bar" /><div className="admin-login-veil" /><div className="admin-login-story"><Link to="/" className="admin-login-brand">NOIR <i>&amp;</i> CRUMB</Link><p className="label label--dark"><span className="diamond" />The management suite</p><h1>Every detail.<br /><em>Beautifully managed.</em></h1><p>Orders, reservations, menus and the story behind the room — together in one considered workspace.</p></div></section>
      <section className="admin-login-panel"><div className="admin-login-form-wrap"><Link to="/" className="admin-back-link"><ArrowLeft size={14} />Back to the website</Link><span className="admin-login-icon"><LockKeyhole size={22} strokeWidth={1.4} /></span><p className="admin-eyebrow">Demo administration access</p><h2>Welcome back.</h2><p className="admin-login-intro">Sign in to manage the Noir &amp; Crumb demonstration.</p>
        <form onSubmit={submit} noValidate>
          <div className="admin-field"><label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={!!errors.email} />{errors.email && <span className="admin-field-error">{errors.email}</span>}</div>
          <div className="admin-field"><label htmlFor="admin-password">Password</label><div className="admin-password"><input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={!!errors.password} /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{errors.password && <span className="admin-field-error">{errors.password}</span>}</div>
          <button type="submit" className="admin-button admin-button--primary admin-login-submit">Sign In<ArrowUpRight size={16} /></button>
        </form>
        <section className="admin-experience-invite" aria-labelledby="admin-experience-title">
          <h3 id="admin-experience-title">Curious what happens behind the scenes?</h3>
          <p>Explore the management experience behind our restaurant website and discover how the platform brings restaurant operations together.</p>
          <Link to="/dashboard-preview" className="admin-experience-link">Admin Experience<ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" /></Link>
        </section>
        <p className="admin-security-note">LocalStorage authentication is for demonstration only and is not production security.</p>
      </div></section>
    </main>
  );
}
