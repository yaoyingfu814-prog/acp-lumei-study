import { useState } from 'react';
import { useStudyStore, STAGES } from './hooks/useStudyStore';
import { BottomNav } from './components/BottomNav';
import { LumeiBubble } from './components/LumeiBubble';
import { ConfettiBurst } from './components/ConfettiBurst';
import { StageMap } from './components/StageMap';
import { StageDetail } from './components/StageDetail';
import { DailyCombo, type PracticeMode } from './components/DailyCombo';
import { WrongBook } from './components/WrongBook';
import { GrowthHouse } from './components/GrowthHouse';
import { ArchiveModal } from './components/ArchiveModal';
import type { BadgeProgress, MainTab, Stage } from './types';

export default function App() {
  const {
    progress,
    toast,
    showConfetti,
    currentLevel,
    nextLevel,
    currentBondLevel,
    nextBondLevel,
    currentMood,
    badgeProgressList,
    unlockedAccessories,
    activeChallenge,
    overallPercent,
    totalCardsCount,
    totalQuizzesCount,
    isStageUnlocked,
    markCardRead,
    recordStageAnswer,
    recordComboAnswer,
    recordPerfectStage,
    clearStage,
    resolveWrongItem,
    recordMockExamResult,
    equipAccessory,
    exportProgressShareText,
    exportProgressJson,
    importProgress,
    resetProgress,
    triggerToast,
  } = useStudyStore();

  const [activeTab, setActiveTab] = useState<MainTab>('map');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('combo');
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const handleSelectStage = (stage: Stage) => {
    setSelectedStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: MainTab) => {
    setSelectedStage(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMockExam = () => {
    setSelectedStage(null);
    setPracticeMode('mock');
    setActiveTab('combo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenChallengeAction = (challenge: BadgeProgress) => {
    const key = challenge.badge.metricKey;
    if (key === 'stage1Mastery' && STAGES[0]) {
      handleSelectStage(STAGES[0]);
      return;
    }
    if (key === 'stage2Mastery' && STAGES[1]) {
      if (isStageUnlocked(2)) {
        handleSelectStage(STAGES[1]);
      } else {
        triggerToast(
          '先通关第 1 关就能开启第 2 关「知识库领航员」试炼啦！',
          'encourage'
        );
      }
      return;
    }
    if (key === 'bestMockScore') {
      handleOpenMockExam();
      return;
    }
    if (key === 'resolvedWrongCount') {
      handleTabChange('wrong');
      return;
    }
    if (key === 'maxCombo' || key === 'maxMultiChoiceStreak') {
      setPracticeMode('combo');
      handleTabChange('combo');
      return;
    }
    handleTabChange('growth');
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
            onRecordPerfectStage={recordPerfectStage}
            onClearStage={clearStage}
            onGoNextStage={(nextStage) => handleSelectStage(nextStage)}
          />
        ) : (
          <>
            {activeTab === 'map' && (
              <StageMap
                progress={progress}
                currentLevel={currentLevel}
                currentBondLevel={currentBondLevel}
                nextBondLevel={nextBondLevel}
                currentMood={currentMood}
                unlockedAccessories={unlockedAccessories}
                activeChallenge={activeChallenge}
                overallPercent={overallPercent}
                isStageUnlocked={isStageUnlocked}
                onSelectStage={handleSelectStage}
                onLockedTap={(stage) =>
                  triggerToast(
                    `先通关第 ${stage.order - 1} 关打卡就能解锁这关哦！也可以点右上角切到「自由选关」~`,
                    'encourage'
                  )
                }
                onEquipAccessory={equipAccessory}
                onOpenMockExam={handleOpenMockExam}
                onOpenChallengeAction={handleOpenChallengeAction}
                onOpenArchive={() => setArchiveOpen(true)}
              />
            )}

            {activeTab === 'combo' && (
              <DailyCombo
                progress={progress}
                mode={practiceMode}
                onModeChange={setPracticeMode}
                onComboAnswer={recordComboAnswer}
                onCompleteMockExam={recordMockExamResult}
                onGoWrongBook={() => handleTabChange('wrong')}
              />
            )}

            {activeTab === 'wrong' && (
              <WrongBook
                progress={progress}
                onResolveWrong={resolveWrongItem}
                onGoCombo={() => {
                  setPracticeMode('combo');
                  handleTabChange('combo');
                }}
              />
            )}

            {activeTab === 'growth' && (
              <GrowthHouse
                progress={progress}
                currentLevel={currentLevel}
                nextLevel={nextLevel}
                currentBondLevel={currentBondLevel}
                badgeProgressList={badgeProgressList}
                totalCardsCount={totalCardsCount}
                totalQuizzesCount={totalQuizzesCount}
                onEquipAccessory={equipAccessory}
                onOpenArchive={() => setArchiveOpen(true)}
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

        {/* Daily Learning Backup & Restore Modal (Portal z-[80]) */}
        <ArchiveModal
          open={archiveOpen}
          progress={progress}
          currentLevel={currentLevel}
          totalCardsCount={totalCardsCount}
          totalQuizzesCount={totalQuizzesCount}
          shareText={archiveOpen ? exportProgressShareText() : ''}
          jsonText={archiveOpen ? exportProgressJson() : ''}
          onClose={() => setArchiveOpen(false)}
          onImport={importProgress}
        />
      </div>
    </div>
  );
}
