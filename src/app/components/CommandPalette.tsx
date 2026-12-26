import { useEffect, useState, useCallback } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  Home,
  Code2,
  Briefcase,
  FolderKanban,
  Mail,
  SunMoon,
  Clipboard,
  Github,
  Linkedin,
  FileText,
  PartyPopper,
} from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "./ui/command";

interface CommandPaletteProps {
  onOpenResumeModal: () => void;
}

const CONFETTI_COLORS = [
  "var(--accent-teal)",
  "var(--accent-blue)",
  "var(--accent-purple)",
  "var(--accent-amber)",
];

export function CommandPalette({ onOpenResumeModal }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState<number | null>(null);
  const { setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  }, []);

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
    setOpen(false);
  };

  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText("gokhleshns@gmail.com");
    toast("Email copied to clipboard");
    setOpen(false);
  };

  const handleOpenLink = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  const handleOpenResume = () => {
    onOpenResumeModal();
    setOpen(false);
  };

  const handleConfetti = () => {
    setOpen(false);
    setConfettiKey(Date.now());
  };

  return (
    <>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigate">
            <CommandItem onSelect={() => scrollToSection("about")}>
              <Home />
              <span>Go to About</span>
            </CommandItem>
            <CommandItem onSelect={() => scrollToSection("tech")}>
              <Code2 />
              <span>Go to Tech</span>
            </CommandItem>
            <CommandItem onSelect={() => scrollToSection("experience")}>
              <Briefcase />
              <span>Go to Experience</span>
            </CommandItem>
            <CommandItem onSelect={() => scrollToSection("projects")}>
              <FolderKanban />
              <span>Go to Projects</span>
            </CommandItem>
            <CommandItem onSelect={() => scrollToSection("contact")}>
              <Mail />
              <span>Go to Contact</span>
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Actions">
            <CommandItem onSelect={handleToggleTheme}>
              <SunMoon />
              <span>Toggle theme</span>
            </CommandItem>
            <CommandItem onSelect={handleCopyEmail}>
              <Clipboard />
              <span>Copy email address</span>
            </CommandItem>
            <CommandItem onSelect={handleOpenResume}>
              <FileText />
              <span>View resume</span>
            </CommandItem>
            <CommandItem
              onSelect={() => handleOpenLink("https://github.com/gokhlesh-kumar")}
            >
              <Github />
              <span>Open GitHub profile</span>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                handleOpenLink("https://www.linkedin.com/in/gokhlesh-kumar")
              }
            >
              <Linkedin />
              <span>Open LinkedIn</span>
            </CommandItem>
            <CommandItem onSelect={handleConfetti}>
              <PartyPopper />
              <span>Surprise me</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <ConfettiBurst triggerKey={confettiKey} />
    </>
  );
}

function ConfettiBurst({ triggerKey }: { triggerKey: number | null }) {
  const [pieces, setPieces] = useState<
    { id: number; angle: number; distance: number; color: string; rotate: number }[]
  >([]);

  useEffect(() => {
    if (triggerKey === null) return;
    const newPieces = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      angle: (Math.PI * 2 * i) / 24 + Math.random() * 0.4,
      distance: 120 + Math.random() * 180,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotate: Math.random() * 360,
    }));
    setPieces(newPieces);

    const timeout = setTimeout(() => setPieces([]), 1300);
    return () => clearTimeout(timeout);
  }, [triggerKey]);

  return (
    <AnimatePresence>
      {pieces.length > 0 && (
        <div className="fixed inset-0 z-[150] pointer-events-none flex items-center justify-center">
          {pieces.map((piece) => (
            <motion.div
              key={piece.id}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: Math.cos(piece.angle) * piece.distance,
                y: Math.sin(piece.angle) * piece.distance,
                opacity: 0,
                rotate: piece.rotate,
              }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute w-2.5 h-2.5 rounded-sm"
              style={{ background: piece.color }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
