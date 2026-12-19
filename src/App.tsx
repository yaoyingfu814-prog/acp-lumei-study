import { useState } from 'react';
import { useStudyStore } from './hooks/useStudyStore';
import { BottomNav } from './components/BottomNav';
import { LumeiBubble } from './components/LumeiBubble';
import { ConfettiBurst } from './components/ConfettiBurst';
import { StageMap } from './components/StageMap';
import { StageDetail } from './components/StageDetail';
import { DailyCombo } from './components/DailyCombo';
import { WrongBook } from './components/WrongBook';
import { GrowthHouse } from './components/GrowthHouse';
import type { MainTab, Stage } from './types';

export default function App() {
  const {
    progress,
    toast,
    showConfetti,
    currentLevel,
    nextLevel,
    overallPercent,
    totalCardsCount,
    totalQuizzesCount,
    isStageUnlocked,
    markCardRead,
    recordStageAnswer,
    recordComboAnswer,
    clearStage,
    resolveWrongItem,
    resetProgress,
    triggerToast,
  } = useStudyStore();

  const [activeTab, setActiveTab] = useState<MainTab>('map');
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);

  const handleSelectStage = (stage: Stage) => {
    setSelectedStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: MainTab) => {
    setSelectedStage(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full flex justify-center">
      <div className="w-full max-w-[480px] min-h-screen relative px-4 pt-3 pb-24">
        {/* Global Lumei Feedback Bubble & Confetti */}
        <LumeiBubble toast={toast} />
        <ConfettiBurst active={showConfetti} />

        {/* Stage Detail View (Independent Full-Screen View) */}
        {selectedStage ? (
          <StageDetail
            key={selectedStage.id}
            stage={selectedStage}
            progress={progress}
            onBack={() => setSelectedStage(null)}
            onMarkCardRead={markCardRead}
            onRecordAnswer={recordStageAnswer}
            onClearStage={clearStage}
            onGoNextStage={(nextStage) => handleSelectStage(nextStage)}
          />
        ) : (
          <>
            {activeTab === 'map' && (
              <StageMap
                progress={progress}
                currentLevel={currentLevel}
                overallPercent={overallPercent}
                isStageUnlocked={isStageUnlocked}
                onSelectStage={handleSelectStage}
                onLockedTap={(stage) =>
                  triggerToast(
                    `先通关第 ${stage.order - 1} 关打卡就能解锁这关哦！也可以点右上角切到「自由选关」~`,
                    'encourage'
                  )
                }
              />
            )}

            {activeTab === 'combo' && (
              <DailyCombo
                progress={progress}
                onComboAnswer={recordComboAnswer}
              />
            )}

            {activeTab === 'wrong' && (
              <WrongBook
                progress={progress}
                onResolveWrong={resolveWrongItem}
                onGoCombo={() => handleTabChange('combo')}
              />
            )}

            {activeTab === 'growth' && (
              <GrowthHouse
                progress={progress}
                currentLevel={currentLevel}
                nextLevel={nextLevel}
                totalCardsCount={totalCardsCount}
                totalQuizzesCount={totalQuizzesCount}
                onReset={resetProgress}
              />
            )}

            {/* Bottom 4-Tab WeChat Navigation */}
            <BottomNav
              activeTab={activeTab}
              onChange={handleTabChange}
              wrongCount={progress.wrongBook.length}
            />
          </>
        )}
      </div>
    </div>
  );
}
