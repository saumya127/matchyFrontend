import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Notice } from "../components/ui/notice.jsx";
import { syncAdminJobs } from "../services/jobs.js";

const ADMIN_SYNC_SECRET = import.meta.env.VITE_ADMIN_SYNC_SECRET || "";

function summarizeSync(results) {
  const inserted = results.reduce((total, result) => total + result.inserted, 0);
  const duplicates = results.reduce((total, result) => total + result.duplicates, 0);
  return `${inserted} new ${inserted === 1 ? "opening" : "openings"} saved · ${duplicates} already listed.`;
}

export default function AdminSyncPage() {
  const { adminSecret } = useParams();
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!ADMIN_SYNC_SECRET || adminSecret !== ADMIN_SYNC_SECRET) {
    return <main className="grid min-h-screen place-items-center px-6"><p className="font-mono text-[12px] text-muted-foreground">Not found.</p></main>;
  }

  async function sync() {
    setSyncing(true);
    setMessage("");
    setError("");
    try {
      const { results } = await syncAdminJobs(ADMIN_SYNC_SECRET);
      const failed = results.filter((result) => result.error);
      setMessage(summarizeSync(results));
      if (failed.length) setError(failed.map((result) => `${result.source}: ${result.error}`).join(" "));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm">
        <Button type="button" className="w-full" onClick={sync} disabled={syncing}>
          <RefreshCw size={15} strokeWidth={1.75} className={syncing ? "animate-spin" : ""} />
          {syncing ? "Syncing…" : "Sync jobs"}
        </Button>
        <Notice className="mt-4">{message}</Notice>
        <Notice tone="error" className="mt-3">{error}</Notice>
      </div>
    </main>
  );
}
