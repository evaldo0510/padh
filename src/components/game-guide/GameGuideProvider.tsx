import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export type GuideTurn = {role:"user"|"assistant"; content:string};
type GuideMemory = {
  turns: GuideTurn[];
  append: (turns: GuideTurn[]) => void;
  reset: () => void;
  generation: () => number;
  resetVersion: number;
  consent: boolean;
  setConsent: (value:boolean)=>void;
  auto: boolean;
  setAuto: (value:boolean|((previous:boolean)=>boolean))=>void;
};
const GuideContext = createContext<GuideMemory | null>(null);

function MemoryProvider({children}:{children:ReactNode}) {
  const [turns, setTurns] = useState<GuideTurn[]>([]);
  const [consent,setConsent]=useState(false);
  const [auto,setAuto]=useState(false);
  const epoch = useRef(0);
  const [resetVersion,setResetVersion]=useState(0);
  const account = useRef<string|null|undefined>(undefined);
  const reset = () => { epoch.current++; setTurns([]); setConsent(false); setAuto(false); setResetVersion(epoch.current); };
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      if (account.current !== undefined && account.current !== id) reset();
      account.current = id;
    });
    return () => { subscription.unsubscribe(); epoch.current++; };
  }, []);
  return <GuideContext.Provider value={{
    turns, append: next => setTurns(current=>[...current,...next].slice(-8)),
    reset, generation:()=>epoch.current, resetVersion, consent, setConsent, auto, setAuto,
  }}>{children}</GuideContext.Provider>;
}

// Remount on entering/leaving the Games universe: no historical chat leaks
// from a previous visit or another signed-in user on the same browser.
export function GameGuideBoundary({children}:{children:ReactNode}) {
  const { pathname } = useLocation();
  const inside = pathname === "/padh-games" || pathname.startsWith("/padh-games/");
  return inside ? <MemoryProvider>{children}</MemoryProvider> : <>{children}</>;
}
export function useGameGuideMemory() {
  const value = useContext(GuideContext);
  if (!value) throw new Error("GameGuide requires GameGuideBoundary");
  return value;
}
