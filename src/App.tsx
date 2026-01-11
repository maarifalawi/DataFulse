import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/contexts/AppContext";
import { PasscodeGate } from "@/components/auth/PasscodeGate";
import { MainLayout } from "@/components/layout/MainLayout";
import { PageTransition } from "@/components/common/PageTransition";
import Overview from "@/pages/Overview";
import UploadData from "@/pages/UploadData";
import SettingsPage from "@/pages/Settings";
import RecommendationsPage from "@/pages/Recommendations";
import UserDetailPage from "@/pages/UserDetail";
import SimulatorPage from "@/pages/Simulator";
import CohortRetention from "@/pages/CohortRetention";
import { SegmentationPage, DatasetsPage } from "@/pages/DashboardPages";
import TutorialPage from "@/pages/Tutorial";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppProvider>
        <PasscodeGate>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <MainLayout>
              <PageTransition>
                <Routes>
                  <Route path="/" element={<Overview />} />
                  <Route path="/cohort" element={<CohortRetention />} />
                  <Route path="/segmentation" element={<SegmentationPage />} />
                  <Route path="/recommendations" element={<RecommendationsPage />} />
                  <Route path="/simulator" element={<SimulatorPage />} />
                  <Route path="/upload" element={<UploadData />} />
                  <Route path="/datasets" element={<DatasetsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/tutorial" element={<TutorialPage />} />
                  <Route path="/user/:userId" element={<UserDetailPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </PageTransition>
            </MainLayout>
          </BrowserRouter>
        </PasscodeGate>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
