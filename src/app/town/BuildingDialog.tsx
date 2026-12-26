import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { AboutPanel } from "./AboutPanel";
import { ExperienceTimeline } from "../components/ExperienceTimeline";
import { FeaturedProjects } from "../components/FeaturedProjects";
import { ContactSection } from "../components/ContactSection";
import { TechStack } from "../components/TechStack";
import { SkillsSection } from "../components/SkillsSection";
import { PyLab } from "./PyLab";
import { BUILDINGS } from "./world";
import type { BuildingId } from "./types";

interface BuildingDialogProps {
  buildingId: BuildingId | null;
  onClose: () => void;
}

export function BuildingDialog({ buildingId, onClose }: BuildingDialogProps) {
  const label = buildingId ? BUILDINGS.find((b) => b.id === buildingId)?.label : "";

  return (
    <Dialog open={buildingId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="glass-strong border-0 max-w-[calc(100%-2rem)] sm:max-w-3xl md:max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl"
        style={{ color: "var(--text-primary)" }}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        {buildingId === "about" && <AboutPanel />}
        {buildingId === "experience" && <ExperienceTimeline variant="panel" />}
        {buildingId === "projects" && <FeaturedProjects variant="panel" />}
        {buildingId === "contact" && <ContactSection variant="panel" />}
        {buildingId === "tech" && (
          <div className="space-y-4">
            <TechStack variant="panel" />
            <SkillsSection variant="panel" />
          </div>
        )}
        {buildingId === "lab" && <PyLab />}
      </DialogContent>
    </Dialog>
  );
}
