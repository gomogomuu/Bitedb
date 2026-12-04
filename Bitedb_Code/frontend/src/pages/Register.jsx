import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerRequest, login as loginRequest } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import { Input } from "../components/Input";
import Button from "../components/Button";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await registerRequest(form);
      // Log the user straight in after signing up.
      const res = await loginRequest({ email: form.email, password: form.password });
      login(res.data.user, res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-lg border border-stone/30 bg-blush/50 p-8 shadow-sm">
        <p className="eyebrow text-center">Join the table</p>
        <h1 className="mt-2 text-center text-3xl">Create your account</h1>
        <p className="mb-6 mt-1 text-center text-ink-soft">
          Start sharing the recipes you love.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
          />
          <Input
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />
          {error && <p className="text-sm text-rasp">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating account…" : "Sign up"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-herb">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
