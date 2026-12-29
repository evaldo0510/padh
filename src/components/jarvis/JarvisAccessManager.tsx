import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, Loader2, Trash2, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Painel do Evaldo para liberar pessoas no Doutor Poesia (2026-12-18).
// Ele cadastra e-mail (e WhatsApp, se quiser); a pessoa entra no PADH com
// esse e-mail e o botão do Doutor Poesia aparece para ela. Desativar corta na hora.

interface AccessRow {
  id: string;
  email: string;
  name: string | null;
  whatsapp: string | null;
  active: boolean;
}

const JarvisAccessManager: React.FC = () => {
  const [rows, setRows] = useState<AccessRow[]>([]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("jarvis_access")
      .select("id,email,name,whatsapp,active")
      .order("created_at", { ascending: false });
    setRows((data as AccessRow[] | null) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
      setNotice("Digite o e-mail da pessoa para liberar.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("jarvis_access").upsert(
      {
        email: cleanEmail,
        name: name.trim() || null,
        whatsapp: whatsapp.trim() || null,
        active: true,
      },
      { onConflict: "email" },
    );
    setBusy(false);
    if (error) {
      setNotice("Não consegui liberar agora. Tente de novo.");
      return;
    }
    setEmail("");
    setName("");
    setWhatsapp("");
    setNotice(
      `Liberado: ${cleanEmail}. A pessoa entra no PADH com esse e-mail e o botão do Doutor Poesia aparece para ela.`,
    );
    void load();
  };

  const toggle = async (row: AccessRow) => {
    await supabase
      .from("jarvis_access")
      .update({ active: !row.active })
      .eq("id", row.id);
    void load();
  };

  const remove = async (row: AccessRow) => {
    await supabase.from("jarvis_access").delete().eq("id", row.id);
    void load();
  };

  return (
    <section className="rounded-2xl border border-primary/20 bg-card p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <KeyRound className="h-5 w-5 text-primary" /> Quem pode usar o Doutor Poesia
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Só você, por enquanto. Para liberar alguém, cadastre o e-mail dela
        aqui — ela entra no PADH com esse e-mail e o botão do Doutor Poesia aparece
        no painel principal dela. Desativar corta o acesso na hora.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <Input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="E-mail da pessoa"
          type="email"
          autoComplete="off"
        />
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nome (opcional)"
          autoComplete="off"
        />
        <Input
          value={whatsapp}
          onChange={(event) => setWhatsapp(event.target.value)}
          placeholder="WhatsApp (opcional)"
          autoComplete="off"
        />
      </div>
      <Button className="mt-3" onClick={add} disabled={busy}>
        {busy ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="mr-2 h-4 w-4" />
        )}
        Liberar pessoa
      </Button>
      {notice && <p className="mt-3 text-sm text-primary">{notice}</p>}
      {rows.length > 0 && (
        <ul className="mt-4 space-y-2">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3 text-sm"
            >
              <span className="font-medium">{row.name ?? row.email}</span>
              <span className="text-muted-foreground">{row.email}</span>
              {row.whatsapp && (
                <span className="text-muted-foreground">{row.whatsapp}</span>
              )}
              <span
                className={
                  row.active ? "text-emerald-500" : "text-muted-foreground"
                }
              >
                {row.active ? "liberado" : "desativado"}
              </span>
              <span className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" onClick={() => toggle(row)}>
                  {row.active ? "Desativar" : "Reativar"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Remover ${row.email}`}
                  onClick={() => remove(row)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default JarvisAccessManager;
