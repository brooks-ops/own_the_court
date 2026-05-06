import { Crown, Dumbbell, Home, MapPin, Plus, Trophy, UserRound } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import otcMark from "../assets/otc-mark.svg";
import CreateCourtModal from "./CreateCourtModal.jsx";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/courts", label: "Courts", icon: MapPin },
  { to: "/skills", label: "Skills", icon: Dumbbell },
  { to: "/king", label: "King", icon: Crown },
  { to: "/leaderboard", label: "Board", icon: Trophy },
  { to: "/profile", label: "Profile", icon: UserRound },
];

export default function Layout({ children }) {
  const [createCourtOpen, setCreateCourtOpen] = useState(false);

  return (
    <div className="min-h-screen bg-asphalt text-zinc-100">
      <div className="court-texture fixed inset-0 -z-10" />
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-asphalt/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <img src={otcMark} alt="Own The Court mark" className="h-10 w-10 rounded-lg ring-1 ring-gold/30" />
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-gold">Own The Court</p>
              <p className="hidden text-xs text-zinc-400 sm:block">Find your court. Build your game. Own the crown.</p>
            </div>
          </div>
          <nav className="hidden items-center gap-1 rounded-lg border border-zinc-800 bg-black/50 p-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition ${
                    isActive ? "bg-gold text-black" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                  }`
                }
              >
                <item.icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <button
            className="hidden items-center gap-2 rounded-lg bg-gold px-3 py-2 text-sm font-black uppercase text-black transition hover:bg-yellow-300 lg:flex"
            type="button"
            onClick={() => setCreateCourtOpen(true)}
          >
            <Plus size={16} /> Post Run
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:pb-12">{children}</main>

      <button
        type="button"
        className="fixed bottom-24 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-black shadow-[0_18px_42px_rgba(246,195,67,0.25)] transition hover:bg-yellow-300 md:bottom-6"
        onClick={() => setCreateCourtOpen(true)}
        aria-label="Post run here"
      >
        <Plus size={25} strokeWidth={3} />
      </button>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-800 bg-black/95 px-2 pb-2 pt-1 backdrop-blur md:hidden">
        <div className="grid grid-cols-6 rounded-xl border border-zinc-800 bg-zinc-950/80">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-lg px-1 py-3 text-[11px] transition ${
                  isActive ? "bg-gold text-black" : "text-zinc-400"
                }`
              }
            >
              <item.icon size={19} strokeWidth={2.2} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
      <CreateCourtModal open={createCourtOpen} onClose={() => setCreateCourtOpen(false)} />
    </div>
  );
}
