import {
  LayoutDashboard,
  HeartHandshake,
  School,
  FlaskConical,
  ContactRound,
  LucideIcon,
} from "lucide-react";

export interface NavSubItem {
  label: string;
  path: string;
  description?: string;
}

export interface NavSection {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
  items: NavSubItem[];
}

// Organização aprovada por Evaldo (2026-12-18): a PCH é a abordagem, uma
// linguagem única; o PADH é a ferramenta/plataforma onde ela vive.
// Trilhas: Viver (pessoa), Formar (profissional) e Ciência como base.
export const NAV_SECTIONS: NavSection[] = [
  {
    id: "inicio",
    label: "Início",
    icon: LayoutDashboard,
    path: "/dashboard",
    items: [
      { label: "Meu painel", path: "/dashboard" },
      { label: "Explorar", path: "/explorar" },
      { label: "Minha evolução", path: "/consciencia/historico" },
    ],
  },
  {
    id: "viver",
    label: "Viver",
    icon: HeartHandshake,
    path: "/jornada",
    items: [
      { label: "Jornada PADH", path: "/jornada", description: "Sua travessia pessoal em 4 fases" },
      { label: "Diagnóstico", path: "/diagnostico-jornada", description: "Descubra por onde começar" },
      { label: "Ferramentas", path: "/ferramentas", description: "As 8 ferramentas poéticas" },
      { label: "Biblioteca de Práticas", path: "/biblioteca-exercicios" },
      { label: "Livro-Curso", path: "/livro-curso" },
      { label: "Prisão Interior", path: "/prisao-interior", description: "A porta de entrada da Jornada" },
      { label: "Aula de Fundamentos", path: "/aula-exclusiva" },
      { label: "Aulas e vídeos", path: "/videos" },
      { label: "Estúdio PCH", path: "/estudio-pch" },
    ],
  },
  {
    id: "formar",
    label: "Formar",
    icon: School,
    path: "/formacao",
    items: [
      { label: "Formação em PCH", path: "/formacao", description: "Para quem quer aprofundar e aplicar" },
      { label: "Módulo 1 — Base Teórica", path: "/formacao/modulo/modulo-1" },
      { label: "Módulo 2 — Reestruturação de Crenças", path: "/formacao/modulo/modulo-2" },
      { label: "Módulo 3 — Linguagem Hipnótica", path: "/formacao/modulo/modulo-3" },
      { label: "Módulo 4 — Poemas Hipnóticos", path: "/formacao/modulo/modulo-4" },
      { label: "Módulo 5 — Metáforas Curativas", path: "/formacao/modulo/modulo-5" },
      { label: "Módulo 6 — Poesia Terapêutica", path: "/formacao/modulo/modulo-6" },
      { label: "Módulo 7 — Sessão P.A.D.H.", path: "/formacao/modulo/modulo-7" },
      { label: "Módulo 8 — Práticas Avançadas", path: "/formacao/modulo/modulo-8" },
      { label: "Recursos clínicos", path: "/recursos-clinicos" },
      { label: "Prontuário PCH", path: "/prontuario-pch" },
    ],
  },
  {
    id: "ciencia",
    label: "Ciência",
    icon: FlaskConical,
    path: "/ciencia-da-poesia",
    items: [
      { label: "Ciência da Poesia", path: "/ciencia-da-poesia", description: "A base por trás da abordagem" },
      { label: "Fundamentação", path: "/fundamentacao" },
      { label: "Mapa cerebral", path: "/mapa-cerebral" },
    ],
  },
  {
    id: "perfil",
    label: "Perfil",
    icon: ContactRound,
    path: "/meu-produto",
    items: [
      { label: "Meu produto", path: "/meu-produto" },
      { label: "Planos", path: "/planos" },
      { label: "Acesso Total PADH", path: "/combo-padh" },
      { label: "Sobre", path: "/sobre" },
      { label: "Contato", path: "/contato" },
    ],
  },
];
