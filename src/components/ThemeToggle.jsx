import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Sun, Moon, Droplets } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1 w-full">
      <Button
        variant={theme === "light" ? "secondary" : "ghost"}
        size="sm"
        className="w-full justify-start text-sm"
        onClick={() => setTheme("light")}
      >
        <Sun className="h-4 w-4 mr-3" /> Light
      </Button>
      <Button
        variant={theme === "dark" ? "secondary" : "ghost"}
        size="sm"
        className="w-full justify-start text-sm"
        onClick={() => setTheme("dark")}
      >
        <Moon className="h-4 w-4 mr-3" /> Luxury Dark
      </Button>
      <Button
        variant={theme === "aqua" ? "secondary" : "ghost"}
        size="sm"
        className="w-full justify-start text-sm"
        onClick={() => setTheme("aqua")}
      >
        <Droplets className="h-4 w-4 mr-3 text-cyan-400" /> Aqua
      </Button>
    </div>
  );
}
