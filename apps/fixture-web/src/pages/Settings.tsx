import { useEffect, useState } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import { storage } from "../services/storage";

const TOKEN_KEY = "acme.session.token";

export default function Settings() {
  const [token, setToken] = useState("");
  const [saved, setSaved] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);

  useEffect(() => {
    setToken(storage.get(TOKEN_KEY) ?? "");
  }, []);

  return (
    <main className="min-h-screen bg-surface-alt py-16">
      <div className="max-w-2xl mx-auto px-6 flex flex-col gap-6">
        <h1 className="text-3xl font-bold text-ink-900 m-0">Settings</h1>

        <Card title="Session token">
          <p className="text-sm text-ink-600 m-0">
            Stored today in <code className="font-mono text-xs">localStorage</code>. On native this must move to{" "}
            <code className="font-mono text-xs">expo-secure-store</code> (Keychain / Keystore).
          </p>
          <input
            className="border border-surface-alt rounded-md px-4 py-2 font-mono text-sm"
            value={token}
            onChange={(e) => { setToken(e.target.value); setSaved(false); }}
            placeholder="sess_…"
            aria-label="Session token"
          />
          <div className="flex gap-3 items-center">
            <Button onClick={() => { storage.set(TOKEN_KEY, token); setSaved(true); }}>Save token</Button>
            {saved ? <span className="text-sm text-status-success">Saved ✓</span> : null}
          </div>
        </Card>

        <Card title="Notifications">
          <label className="flex items-center gap-3 text-ink-900">
            <input type="checkbox" checked={pushEnabled} onChange={(e) => setPushEnabled(e.target.checked)} />
            Push notifications for trial expirations
          </label>
        </Card>

        <Card title="Danger zone">
          <Button variant="ghost" onClick={() => { storage.remove(TOKEN_KEY); setToken(""); }}>
            Sign out everywhere
          </Button>
        </Card>
      </div>
    </main>
  );
}
