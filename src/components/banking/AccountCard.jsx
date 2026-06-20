import { useRef, useState } from "react";
import { Cpu, Wifi } from "lucide-react";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function AccountCard({ account }) {
  const cardRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation: ranges from -15 to 15 degrees
    const rotateY = ((x / rect.width) - 0.5) * 30;
    const rotateX = ((y / rect.height) - 0.5) * -30;
    
    // Calculate glare position
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setRotation({ x: rotateX, y: rotateY });
    setGlare({ x: glareX, y: glareY, opacity: 0.15 });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setGlare({ ...glare, opacity: 0 });
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  return (
    <div className="relative group perspective-[1500px]">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        className={cn(
          "relative w-full h-56 rounded-2xl p-6 overflow-hidden transition-all duration-200 ease-out",
          "bg-gradient-to-br from-primary via-primary-glow to-primary shadow-2xl cursor-pointer"
        )}
        style={{
          transform: isHovered 
            ? `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(1.02, 1.02, 1.02)` 
            : "rotateX(0) rotateY(0) scale3d(1, 1, 1)",
          transformStyle: "preserve-3d"
        }}
      >
        {/* Dynamic Glare Overlay */}
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 60%)`,
            mixBlendMode: "overlay"
          }}
        />

        {/* Card Background Pattern (optional subtle noise or mesh) */}
        <div className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} 
        />

        {/* Content Layer */}
        <div className="relative h-full flex flex-col justify-between" style={{ transform: "translateZ(30px)" }}>
          
          {/* Top Row */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-white/80 uppercase tracking-widest text-xs font-semibold drop-shadow-sm">
                MahaRaaj Bank
              </h3>
              <p className="text-white font-medium text-sm mt-0.5 capitalize drop-shadow-sm">
                {account.accountType}
              </p>
            </div>
            <Wifi className="size-6 text-white/90 rotate-90" strokeWidth={2.5} />
          </div>

          {/* Chip */}
          <div className="mt-4">
            <div className="w-12 h-9 rounded bg-gradient-to-br from-[#ffd700] to-[#b8860b] shadow-sm flex items-center justify-center border border-yellow-600/30">
              <Cpu className="size-6 text-yellow-900/40" strokeWidth={1} />
            </div>
          </div>

          {/* Account Details */}
          <div className="mt-auto">
            <div className="font-mono text-xl tracking-[0.2em] text-white drop-shadow-md">
              **** **** **** {account.accountNumber.slice(-4)}
            </div>
            <div className="flex justify-between items-end mt-4">
              <div>
                <p className="text-white/70 text-[10px] uppercase tracking-widest mb-1 drop-shadow-sm">Cardholder</p>
                <p className="text-white text-sm font-semibold uppercase tracking-wider drop-shadow-sm">
                  VIP CUSTOMER
                </p>
              </div>
              <div className="text-right">
                <p className="text-white/70 text-[10px] uppercase tracking-widest mb-1 drop-shadow-sm">Available</p>
                <p className="text-white text-lg font-bold drop-shadow-md">{money(account.balance)}</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
