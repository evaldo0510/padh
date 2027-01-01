import React from "react";
import { Link } from "react-router-dom";
import { usePageLoading } from "@/hooks/usePageLoading";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import SEOHead from "@/components/seo/SEOHead";

interface PageLayoutProps {
  children: React.ReactNode;
  seo: {
    title?: string;
    description: string;
    path: string;
    jsonLd?: Record<string, unknown>;
  };
  currentPage?: string;
  showBackButton?: boolean;
  loadingDelay?: number;
  hideHeader?: boolean;
  hideFooter?: boolean;
  hideMobileNav?: boolean;
  parentPage?: { name: string; path: string };
  moduleName?: string;
}

const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  seo,
  loadingDelay = 150,
}) => {
  const isLoading = usePageLoading(loadingDelay);

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <SEOHead
        title={seo.title}
        description={seo.description}
        path={seo.path}
        jsonLd={seo.jsonLd}
      />
      <nav className="px-6 py-4"><Link className="font-semibold" to="/">← PADH Games</Link></nav>
      <main className="flex-1 pb-24">{children}</main>
    </div>
  );
};

export default PageLayout;
