import { useEffect, useState } from "react";
import { Navbar } from "../components/navbar.jsx";
import { PageHeading } from "../components/page-heading.jsx";
import { Button } from "../components/ui/button.jsx";
import { FieldLabel, Input } from "../components/ui/input.jsx";
import { Notice } from "../components/ui/notice.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select.jsx";
import { deleteLlmCredential, getLlmProviders, getProviderModels, saveLlmCredential } from "../services/llm.js";

export default function ConfigureKeysPage({ theme, onToggleTheme }) {
  const [providers, setProviders] = useState([]);
  const [provider, setProvider] = useState("openai");
  const [selectedCredentialId, setSelectedCredentialId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [label, setLabel] = useState("");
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
      setSelectedCredentialId((current) => current || loadedProviders.find((item) => item.id === provider)?.credentials?.[0]?.id || "");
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
    setSelectedCredentialId(selectedProvider?.credentials?.[0]?.id || "");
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
      await saveLlmCredential(provider, apiKey, model, label);
      setApiKey("");
      setLabel("");
      setMessage("API key added securely.");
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
      await deleteLlmCredential(provider, selectedCredential.id);
      setMessage("API key removed.");
      await loadProviders();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const selectedProvider = providers.find((item) => item.id === provider);
  const selectedCredential = selectedProvider?.credentials?.find((item) => item.id === selectedCredentialId);
  const availableModels = models.length > 0
    ? models
    : [selectedProvider?.model || selectedProvider?.defaultModel].filter(Boolean);
  const configured = providers.flatMap((item) => (item.credentials || []).map((credential) => ({
    ...credential,
    provider: item.id,
    providerLabel: item.label,
  })));

  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-8 sm:pt-14">
        <PageHeading kicker="Your desk · API keys" title="Bring your own model">
          Matchy uses your own AI key to tailor resumes. Keys are encrypted before they are stored.
        </PageHeading>
        <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
          <form onSubmit={submit} className="max-w-xl space-y-6">
            <FieldLabel>
              Provider
              <Select value={provider} onValueChange={selectProvider}>
                <SelectTrigger aria-label="Select an LLM provider">
                  <SelectValue placeholder="Choose a provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((item) => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldLabel>
            <FieldLabel>
              API key
              <Input required value={apiKey} onChange={(event) => setApiKey(event.target.value)} type="password" autoComplete="off" placeholder="Paste another API key" className="mt-1.5 font-mono text-[14px]" />
              <span className="mt-1.5 block text-[12px] font-normal text-muted-foreground">Add as many keys as you need; existing keys are not replaced.</span>
            </FieldLabel>
            <FieldLabel>
              Key name
              <Input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Personal, work, or project key" className="mt-1.5" />
            </FieldLabel>
            <FieldLabel>
              Model
              <Select value={model || undefined} onValueChange={setModel}>
                <SelectTrigger aria-label="Select an LLM model">
                  <SelectValue placeholder={selectedProvider?.defaultModel || "Choose a model"} />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((availableModel) => <SelectItem key={availableModel} value={availableModel}>{availableModel}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldLabel>
            <Notice tone="error">{error}</Notice>
            <Notice>{message}</Notice>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button disabled={busy}>{busy ? "Saving…" : "Save API key"}</Button>
              <Button type="button" variant="outline" disabled={loadingModels} onClick={loadModels}>
                {loadingModels ? "Loading models…" : "Load available models"}
              </Button>
              {selectedCredential && <Button type="button" variant="quiet" className="ml-2" disabled={busy} onClick={removeCredential}>Remove selected key</Button>}
            </div>
          </form>
          <section aria-labelledby="saved-keys-heading">
            <h2 id="saved-keys-heading" className="border-b border-foreground pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Saved keys</h2>
            <ul className="divide-y divide-border border-b border-border">
              {configured.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="font-serif text-xl font-medium">{item.label}</p>
                    <p className="mt-1 truncate font-mono text-[12px] text-muted-foreground">{item.providerLabel} · {item.maskedApiKey} · {item.model}</p>
                  </div>
                  <button type="button" onClick={() => { setProvider(item.provider); setSelectedCredentialId(item.id); setModel(item.model); setApiKey(""); setModels([]); }} className="link-rule mt-1 shrink-0 text-[13.5px]">Manage</button>
                </li>
              ))}
              {!configured.length && <li className="py-4 font-serif text-[17px] italic text-muted-foreground">No keys saved yet.</li>}
            </ul>
            <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">Only masked values are shown. The full keys are never sent back to the browser.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
