import { useEffect, useMemo, useState } from 'react';
import { useTheme } from './context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';
import BottomNav from './components/layout/BottomNav';
import OnboardingScreen from './components/onboarding/OnboardingScreen';
import ActivationScreen from './components/activation/ActivationScreen';
import DashboardView from './components/dashboard/DashboardView';
import SwipeBoard from './components/matchmaking/SwipeBoard';
import ProfileView from './components/profile/ProfileView';
import ChatView from './components/chat/ChatView';
import WorkplaceView from './components/workplace/WorkplaceView';
import AssistantView from './components/assistant/AssistantView';
import { FEATURES } from './config/features';

// Con el Asistente oculto, sus accesos internos llevan a Chats en vez de a una vista inalcanzable.
const ASSISTANT_VIEW = FEATURES.assistant ? 'assistant' : 'chats';
import HelpCenterView from './components/manual/HelpCenterView';
import PricingView from './components/pricing/PricingView';
import SettingsView from './components/settings/SettingsView';
import AllianceRoomView from './components/alliance-room/AllianceRoomView';
import LikesView from './components/likes/LikesView';
import {
  actionItems,
  chatConversations,
  currentCompany,
  dashboardData,
  demoInitialMatch,
  demoMeetings,
  recommendationColumns,
  recommendedCompanies,
  tasks
} from './data/mockCompanies';
import {
  buildCompanyFromProfile,
  createInitialProfile,
  personalizeRecommendedCompanies
} from './utils/companyProfile';

function App() {
  const { t } = useTheme();
  // Sin pantalla de carga ni login hasta que exista un login/registro real:
  // se entra directo a la app. Para reactivarlos, volver a 'splash' → 'auth'
  // (SplashScreen y AuthScreen siguen en src/components).
  const [stage, setStage] = useState('app');
  const [activeView, setActiveView] = useState('alliances');
  const [showAllianceRoom, setShowAllianceRoom] = useState(false);
  const [matches, setMatches] = useState([demoInitialMatch]);
  const [userPlan, setUserPlan] = useState('starter');
  const [dailyMatchCount, setDailyMatchCount] = useState(0);
  const [workplaceArea, setWorkplaceArea] = useState('general');
  const [companyProfile, setCompanyProfile] = useState(() => createInitialProfile(currentCompany));
  const [meetings, setMeetings] = useState(demoMeetings);
  const [pendingAiOpportunity, setPendingAiOpportunity] = useState(null);

  // Likes recibidos (mock): las primeras empresas recomendadas, algunas como super like
  const [pendingLikes, setPendingLikes] = useState(() =>
    personalizeRecommendedCompanies(recommendedCompanies, createInitialProfile(currentCompany))
      .slice(0, 5)
      .map((company, index) => ({ company, kind: index % 3 === 0 ? 'super' : 'like' }))
  );

  const removeLike = (id) =>
    setPendingLikes((current) => current.filter((item) => item.company.id !== id));

  const handleToggleMeeting = (id) =>
    setMeetings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, done: !m.done } : m))
    );

  const handleScheduleMeeting = (meeting) =>
    setMeetings((prev) => [...prev, { ...meeting, id: `meet-${Date.now()}`, done: false }]);
  const [taskState, setTaskState] = useState(
    tasks.map((task, index) => ({
      ...task,
      id: `${task.area}-${index + 1}`,
      companyName: currentCompany.name
    }))
  );

  const companyView = useMemo(
    () => buildCompanyFromProfile(currentCompany, companyProfile),
    [companyProfile]
  );
  const personalizedCompanies = useMemo(
    () => personalizeRecommendedCompanies(recommendedCompanies, companyProfile),
    [companyProfile]
  );
  const personalizedDashboardData = useMemo(
    () => ({
      ...dashboardData,
      commerce: {
        ...dashboardData.commerce,
        name: companyView.name,
        category: companyProfile.industries.join(' • '),
        location: `${companyProfile.location.city}, ${companyProfile.location.country}`
      }
    }),
    [companyProfile, companyView.name]
  );

  useEffect(() => {
    setTaskState((current) =>
      current.map((task) => ({
        ...task,
        companyName: companyView.name
      }))
    );
  }, [companyView.name]);

  const handleCreateMatch = (company) => {
    setMatches((current) =>
      current.some((item) => item.id === company.id) ? current : [company, ...current]
    );
    setDailyMatchCount((current) => current + 1);
  };

  const handleAcceptLike = (company) => {
    handleCreateMatch(company);
    removeLike(company.id);
  };

  const handleTaskMove = (taskId, nextStatus) => {
    setTaskState((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status: nextStatus } : task))
    );
  };

  const view = useMemo(() => {
    switch (activeView) {
      case 'settings':
        return (
          <SettingsView
            currentPlan={userPlan}
            onCheckoutSuccess={(plan) => setUserPlan(plan)}
            onNavigateToChat={() => setActiveView(ASSISTANT_VIEW)}
            onBack={() => setActiveView('profile')}
          />
        );
      case 'profile':
        return (
          <ProfileView
            company={{
              ...companyView,
              allianceProfile: companyProfile.allianceProfile,
              branches: companyProfile.branches,
              description: companyProfile.description,
              industries: companyProfile.industries,
              location: companyProfile.location
            }}
            onAreaSelect={(area) => {
              setWorkplaceArea(area);
              setActiveView('workplace');
            }}
            onOpenSettings={() => setActiveView('settings')}
            onSave={setCompanyProfile}
          />
        );
      case 'chats':
        return (
          <ChatView
            chatConversations={chatConversations}
            matches={matches}
            onScheduleMeeting={handleScheduleMeeting}
            onOpenAllianceRoom={() => setShowAllianceRoom(true)}
            onOpenAssistant={() => setActiveView(ASSISTANT_VIEW)}
            recommendedCompanies={personalizedCompanies}
            userPlan={userPlan}
          />
        );
      case 'assistant':
        return (
          <AssistantView
            actionItems={actionItems}
            aiEnabled={userPlan === 'scale'}
            company={companyView}
            matches={matches}
            recommendedCompanies={personalizedCompanies}
            recommendations={recommendationColumns}
            opportunities={taskState}
            onCreateOpportunity={(opp) => {
              setPendingAiOpportunity(opp);
              // Auto-navigate to workplace after 1.2s so user sees the confirmation first
              window.setTimeout(() => setActiveView('workplace'), 1200);
            }}
            onNavigateToWorkplace={() => setActiveView('workplace')}
          />
        );
      case 'help':
        return <HelpCenterView onNavigateToChat={() => setActiveView('chats')} />;
      case 'pricing':
        return (
          <PricingView currentPlan={userPlan} onCheckoutSuccess={(plan) => setUserPlan(plan)} />
        );
      case 'workplace':
        return (
          <WorkplaceView
            currentArea={workplaceArea}
            onTaskMove={handleTaskMove}
            tasks={taskState}
            pendingOpportunity={pendingAiOpportunity}
            onOpportunityAdded={() => setPendingAiOpportunity(null)}
          />
        );
      case 'alliances':
        return (
          <SwipeBoard
            companies={personalizedCompanies}
            dailyMatchCount={dailyMatchCount}
            matches={matches}
            myCompany={companyView}
            onMatch={handleCreateMatch}
            onNavigateToChats={() => setActiveView('chats')}
            onOpenPricing={() => setActiveView('pricing')}
            userPlan={userPlan}
          />
        );
      case 'likes':
        return (
          <LikesView likes={pendingLikes} onAccept={handleAcceptLike} onDismiss={removeLike} />
        );
      case 'dashboard':
      default:
        return (
          <DashboardView
            dashboardData={personalizedDashboardData}
            meetings={meetings}
            onAreaSelect={(area) => {
              setWorkplaceArea(area);
              setActiveView('workplace');
            }}
            onNavigateToChats={() => setActiveView('chats')}
            onOpenAlliances={() => setActiveView('alliances')}
            onOpenAllianceRoom={() => setShowAllianceRoom(true)}
            onOpenAssistant={() => setActiveView(ASSISTANT_VIEW)}
            onToggleMeeting={handleToggleMeeting}
            userPlan={userPlan}
          />
        );
    }
  }, [
    activeView,
    companyProfile,
    companyView,
    dailyMatchCount,
    matches,
    pendingAiOpportunity,
    pendingLikes,
    personalizedCompanies,
    personalizedDashboardData,
    taskState,
    userPlan,
    workplaceArea
  ]);

  if (stage === 'activation') {
    return (
      <ActivationScreen
        onFinish={() => {
          setActiveView('alliances');
          setStage('app');
        }}
        onProfileChange={setCompanyProfile}
        profile={companyProfile}
      />
    );
  }

  if (stage === 'onboarding') {
    return (
      <OnboardingScreen
        onFinish={() => setStage('app')}
        profile={companyProfile}
        onProfileChange={setCompanyProfile}
      />
    );
  }

  // La isla de navegación flota sobre el contenido: cada vista reserva su alto abajo (Explorar va a pantalla completa y lo maneja solo).
  const navSpace = activeView === "alliances" ? 0 : "calc(env(safe-area-inset-bottom, 0px) + 84px)";

  return (
    <div className="h-screen overflow-hidden" style={{ background: t.bg, transition: 'background 0.3s ease' }}>
      {showAllianceRoom && (
        <AllianceRoomView onExit={() => setShowAllianceRoom(false)} />
      )}
      <div
        className="flex h-full flex-col"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        {/* ── Full-bleed views ── */}
        <AnimatePresence mode="wait">
          {['alliances', 'profile', 'dashboard', 'chats', 'workplace', 'likes'].includes(activeView) ? (
            <motion.div
              key={activeView}
              className="flex-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{ minHeight: 0, paddingBottom: navSpace }}
            >
              <div className="h-full overflow-hidden">
                {view}
              </div>
            </motion.div>
          ) : (
            <motion.main
              key={activeView}
              className="flex-1 overflow-y-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{ paddingBottom: navSpace }}
            >
              <div className="mx-auto min-w-0 max-w-6xl px-5 py-5 sm:px-6 sm:py-6">
                {view}
              </div>
            </motion.main>
          )}
        </AnimatePresence>
        <BottomNav activeView={activeView} onNavigate={setActiveView} likesCount={pendingLikes.length} />
      </div>
    </div>
  );
}

export default App;
