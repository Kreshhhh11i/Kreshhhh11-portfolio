export const MOBILE_NAV_QUERY = "(width < 1024px)";
export const COMPACT_LAPTOP_QUERY = "(min-width: 1024px) and (max-width: 1260px)";

export const NAV = [
  { id: "home",       label: "Home",       hash: "a1f3c9e", msg: "init: say hello" },
  { id: "exp",        label: "Exp",        hash: "7be20d4", msg: "work: journey & roles" },
  { id: "open-source", label: "Open Src", hash: "9d8a2f1", msg: "contribute: open source" },
  { id: "projects",   label: "Projects",   hash: "f4b108c", msg: "feat: things I shipped" },
  { id: "skills",     label: "Skills",     hash: "c04e8a1", msg: "chore: tools I reach for" },
  { id: "playground", label: "Playground", hash: "5d9b72f", msg: "lab: interactive space" },
  { id: "travel",     label: "Travel",     hash: "c7a24e1", msg: "atlas: places I've been" },
  { id: "contact",    label: "Contact",    hash: "e6a1b30", msg: "merge: let’s build" },
] as const;

export type NavItem = (typeof NAV)[number];
