import { KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Navbar } from "../components/navbar.jsx";
import { Button } from "../components/ui/button.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select.jsx";
import { deleteLlmCredential, getLlmProviders, getProviderModels, saveLlmCredential } from "../services/llm.js";

export default function ConfigureKeysPage({ theme, onToggleTheme }) {
  const [providers, setProviders] = useState([]);
  const [provider, setProvider] = useState("openai");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProviders() {
    try {
      const loadedProviders = await getLlmProviders();
      setProviders(loadedProviders);
      setModel((current) => current || loadedProviders.find((item) => item.id === provider)?.model || "");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    loadProviders();
  }, []);

  function selectProvider(selected) {
    const selectedProvider = providers.find((item) => item.id === selected);
    setProvider(selected);
    setModel(selectedProvider?.model || selectedProvider?.defaultModel || "");
    setModels([]);
    setApiKey("");
    setMessage("");
  }

  async function loadModels() {
    if (!apiKey.trim()) {
      setError("Please paste your API key before loading available models.");
      return;
    }
    setLoadingModels(true);
    setError("");
    try {
      const result = await getProviderModels(provider, apiKey);
      setModels(result.models);
      if (result.models.length > 0 && !result.models.includes(model)) setModel(result.models[0]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingModels(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await saveLlmCredential(provider, apiKey, model);
      setApiKey("");
      setMessage("API key saved securely.");
      await loadProviders();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeCredential() {
    setBusy(true);
    setError("");
    try {
      await deleteLlmCredential(provider);
      setMessage("API key removed.");
      await loadProviders();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const selectedProvider = providers.find((item) => item.id === provider);
  const availableModels = models.length > 0
    ? models
    : [selectedProvider?.model || selectedProvider?.defaultModel].filter(Boolean);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-4xl px-4 pb-12 pt-12 sm:px-6">
        <div className="rounded-[2rem] border border-border bg-card p-8 shadow-xl shadow-primary/10">
          <KeyRound className="text-accent" size={32} />
          <h1 className="mt-4 text-3xl font-semibold">Configure your API keys</h1>
          <p className="mt-2 text-muted-foreground">Your keys are encrypted before they are stored.</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block text-sm font-medium">
              Provider
              <Select value={provider} onValueChange={selectProvider}>
                <SelectTrigger aria-label="Select an LLM provider">
                  <SelectValue placeholder="Choose a provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((item) => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
            <label className="block text-sm font-medium">
              API key
              <input required value={apiKey} onChange={(event) => setApiKey(event.target.value)} type="password" placeholder={selectedProvider?.configured ? "Enter a new key to replace it" : "Paste your API key"} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-foreground outline-none placeholder:text-muted-foreground focus:border-accent" />
            </label>
            <label className="block text-sm font-medium">
              Model
              <Select value={model || undefined} onValueChange={setModel}>
                <SelectTrigger aria-label="Select an LLM model">
                  <SelectValue placeholder={selectedProvider?.defaultModel || "Choose a model"} />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((availableModel) => <SelectItem key={availableModel} value={availableModel}>{availableModel}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
            {selectedProvider?.configured && <p className="text-sm text-muted-foreground">Saved key: {selectedProvider.maskedApiKey}</p>}
            {error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
            {message && <p role="status" className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">{message}</p>}
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="outline" disabled={loadingModels} onClick={loadModels}>
                {loadingModels ? "Loading models..." : "Load available models"}
              </Button>
              <Button disabled={busy}>{busy ? "Saving..." : "Save API key"}</Button>
              {selectedProvider?.configured && <Button type="button" variant="outline" disabled={busy} onClick={removeCredential}>Remove key</Button>}
            </div>
          </form>
          <div className="mt-10 border-t border-border pt-6">
            <h2 className="text-xl font-semibold">Your current keys</h2>
            <p className="mt-1 text-sm text-muted-foreground">Only masked values are shown. The full keys are never sent back.</p>
            <div className="mt-4 space-y-3">
              {providers.filter((item) => item.configured).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-border bg-background/70 px-4 py-3">
                  <div>
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.maskedApiKey} · {item.model}</p>
                  </div>
                  <button type="button" onClick={() => { setProvider(item.id); setModel(item.model); setApiKey(""); setModels([]); }} className="text-sm font-semibold text-accent hover:underline">Manage</button>
                </div>
              ))}
              {!providers.some((item) => item.configured) && <p className="text-sm text-muted-foreground">No provider keys configured yet.</p>}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
