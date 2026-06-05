
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ShieldCheck, Clock, CheckCircle2, XCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { roleRequestService } from "../api/roleRequestService";

import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Spinner from "../components/common/Spinner";

const STATUS_META = {
  pending: { icon: Clock, tone: "text-amber-600", label: "Pending review" },
  approved: { icon: CheckCircle2, tone: "text-accent-600", label: "Approved" },
  rejected: { icon: XCircle, tone: "text-red-500", label: "Rejected" },
};

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [form, setForm] = useState({ currentPassword: "", adminEmail: "" });
  const [errors, setErrors] = useState({});
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadMine = () =>
    roleRequestService
      .getMine()
      .then(setRequests)
      .finally(() => setLoading(false));

  useEffect(() => {
    loadMine();
    
    refreshUser().catch(() => {});
    
  }, []);

  const update = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.currentPassword) next.currentPassword = "Enter your current password";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.adminEmail))
      next.adminEmail = "Enter a valid admin email";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await roleRequestService.create(form.currentPassword, form.adminEmail);
      toast.success("Request sent for admin approval");
      setForm({ currentPassword: "", adminEmail: "" });
      await loadMine();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Request failed");
    } finally {
      setSubmitting(false);
    }
  };

  const hasPending = requests.some((r) => r.status === "pending");

  return (
    <div className="max-w-2xl space-y-6">
      {/* Account */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="font-display text-lg text-zinc-900 dark:text-zinc-50">Account</h3>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-500">Email</dt>
            <dd className="font-medium">{user?.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Role</dt>
            <dd className="font-medium capitalize">{user?.role}</dd>
          </div>
        </dl>
      </section>

      {/* Request admin access */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-accent-600" />
          <h3 className="font-display text-lg text-zinc-900 dark:text-zinc-50">
            Request Admin Access
          </h3>
        </div>
        <p className="mt-1 text-sm text-zinc-500">
          Verify your password and name an admin to review your request. Your
          role changes only after they approve it.
        </p>

        {loading ? (
          <Spinner label="Loading your requests..." />
        ) : (
          <>
            {/* Existing requests */}
            {requests.length > 0 && (
              <div className="mt-4 space-y-2">
                {requests.map((r) => {
                  const meta = STATUS_META[r.status] || STATUS_META.pending;
                  const Icon = meta.icon;
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-2.5 text-sm dark:border-zinc-700"
                    >
                      <span className="text-zinc-500">
                        Reviewer: {r.admin_email}
                      </span>
                      <span className={`flex items-center gap-1.5 font-semibold ${meta.tone}`}>
                        <Icon size={15} /> {meta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {!hasPending && (
              <div className="mt-4 space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  value={form.currentPassword}
                  onChange={update("currentPassword")}
                  error={errors.currentPassword}
                  placeholder="Verify it's you"
                />
                <Input
                  label="Admin Email (reviewer)"
                  type="email"
                  value={form.adminEmail}
                  onChange={update("adminEmail")}
                  error={errors.adminEmail}
                  placeholder="admin@gmail.com"
                />
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? "Sending..." : "Submit Request"}
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="font-display text-lg text-zinc-900 dark:text-zinc-50">Appearance</h3>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-zinc-500">
            Current theme: <span className="font-medium capitalize">{theme}</span>
          </p>
          <Button variant="secondary" onClick={toggleTheme}>
            Switch to {theme === "dark" ? "light" : "dark"} mode
          </Button>
        </div>
      </section>
    </div>
  );
}
