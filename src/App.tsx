import { useState } from "react";
import type { Variant } from "./data/articleContext";
import { articleContext } from "./data/articleContext";
import { ArticleBody } from "./components/ArticleBody";
import { AskFuzzPanel } from "./components/AskFuzzPanel";
import { StickyActionBar } from "./components/StickyActionBar";
import { VariantSwitcher } from "./components/VariantSwitcher";
import { ToastProvider } from "./components/Toast";
import { DemoControls, DemoNav } from "./components/DemoNav";
import { AlertWidgetProvider, useAlertWidgetState } from "./context/AlertWidgetContext";
import { useAlertDigests } from "./hooks/useAlertDigests";
import { AlertWidget } from "./components/alerts/AlertWidget";
import { ScreenerListingPage } from "./components/screener/ScreenerListingPage";
import { ScreenerDetailPage } from "./components/screener/ScreenerDetailPage";
import { mockScreeners, simulateNewDigestLanding } from "./data/mockAlertsBackend";

type Page = "article" | "screeners" | "screener-detail";

function Breadcrumb() {
  return (
    <nav className="text-[13px] text-muted">
      <span>Discover</span>
      <span className="mx-1.5">/</span>
      <span>{articleContext.section}</span>
      <span className="mx-1.5">/</span>
      <span className="text-navy">{articleContext.headline}</span>
    </nav>
  );
}

function HeroImage() {
  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-navy">
      <span className="text-[13px] font-medium tracking-wide text-white/60">hero image</span>
    </div>
  );
}

function ArticlePage({ variant }: { variant: Variant }) {
  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-8 lg:flex-row lg:gap-8 lg:px-8">
      <div className="min-w-0 flex-1 lg:max-w-[720px]">
        <Breadcrumb />
        <h1 className="mt-3 font-heading text-[28px] font-bold leading-tight text-navy">
          {articleContext.headline}
        </h1>
        <div className="mt-5">
          <HeroImage />
        </div>
        <div className="mt-6">
          <ArticleBody variant={variant} />
        </div>

        {variant === "C" && <StickyActionBar variant={variant} />}
      </div>

      <div className="w-full shrink-0 lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:w-[360px]">
        <AskFuzzPanel variant={variant} />
      </div>
    </div>
  );
}

function AppShell() {
  const [page, setPage] = useState<Page>("article");
  const [variant, setVariant] = useState<Variant>("A");
  const [activeScreenerId, setActiveScreenerId] = useState<string | null>(null);
  const [noSubscriptions, setNoSubscriptions] = useState(false);

  const digestApi = useAlertDigests();
  const { flushQueuedPill } = useAlertWidgetState();

  function navigate(next: Page, screenerId?: string) {
    // Real routing would flush the queued pill on its own navigation event;
    // here we do it explicitly since page switches are simulated in-app.
    flushQueuedPill();
    if (screenerId) setActiveScreenerId(screenerId);
    setPage(next);
  }

  const digestsForDemo = noSubscriptions ? [] : digestApi.digests;
  const widgetDigestApi = noSubscriptions
    ? { ...digestApi, digests: [], dayGroups: [], badgeCount: 0, unseenScreenerIds: new Set<string>() }
    : digestApi;

  return (
    <div className="min-h-screen bg-cool">
      {page === "article" && <ArticlePage variant={variant} />}

      {page === "screeners" && (
        <ScreenerListingPage
          digests={digestsForDemo}
          onOpenScreener={(id) => navigate("screener-detail", id)}
        />
      )}

      {page === "screener-detail" && activeScreenerId && (
        <ScreenerDetailPage
          screenerId={activeScreenerId}
          screenerName={mockScreeners.find((s) => s.id === activeScreenerId)?.name ?? ""}
          digests={digestApi.digests}
          markScreenerViewed={digestApi.markScreenerViewed}
          onBack={() => navigate("screeners")}
        />
      )}

      {page === "article" && <VariantSwitcher variant={variant} onChange={setVariant} />}

      <DemoNav page={page} onNavigate={(p) => navigate(p)} />
      <DemoControls
        noSubscriptions={noSubscriptions}
        onToggleNoSubscriptions={() => setNoSubscriptions((v) => !v)}
        onSimulateDigestLanding={() => {
          simulateNewDigestLanding();
          digestApi.refetch();
        }}
      />

      <AlertWidget
        hasSubscriptions={!noSubscriptions}
        digestApi={widgetDigestApi}
        onNavigateToScreener={(id) => navigate("screener-detail", id)}
        onExploreScreeners={() => navigate("screeners")}
      />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AlertWidgetProvider>
        <AppShell />
      </AlertWidgetProvider>
    </ToastProvider>
  );
}

export default App;
