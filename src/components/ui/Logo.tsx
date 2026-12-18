import React from "react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

/** Logo oficial do PADH/PCH (escolhida por Evaldo em 2026-12-18):
 *  pena dourada que forma o P sobre roxo profundo. Mesma marca do ícone
 *  do aplicativo, do favicon e da tela de carregamento. */
const Logo: React.FC<LogoProps> = ({ className = "", size = "md" }) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  return (
    <img
      src="/pch-logo-192.png"
      alt="PADH — Poesia Aplicada ao Desenvolvimento Humano"
      className={`shrink-0 rounded-[22%] object-cover transition-all duration-300 ${sizeClasses[size]} ${className}`}
      draggable={false}
    />
  );
};

export default Logo;
