import { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Copy,
  Check,
  Download,
  Upload,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  FileJson,
} from 'lucide-react';
import {
  GAMIFICATION,
  STAGES,
  parseArchiveText,
} from '../hooks/useStudyStore';
import type { LevelConfig, StudyProgress } from '../types';

type ArchiveTab = 'export' | 'restore';

interface ArchiveModalProps {
  open: boolean;
  progress: StudyProgress;
  currentLevel: LevelConfig;
  totalCardsCount: number;
  totalQuizzesCount: number;
  shareText: string;
  jsonText: string;
  onClose: () => void;
  onImport: (data: StudyProgress) => void;
}

async function copyTextSafely(text: string): Promise<boolean> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for WeChat / iOS Safari WebView
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ArchiveModal({
  open,
  progress,
  currentLevel,
  totalCardsCount,
  totalQuizzesCount,
  shareText,
  jsonText,
  onClose,
  onImport,
}: ArchiveModalProps) {
  const [tab, setTab] = useState<ArchiveTab>('export');
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    setCopyFailed(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const parsedResult = useMemo(() => {
    if (!pasteInput.trim()) return null;
    return parseArchiveText(pasteInput);
  }, [pasteInput]);

  if (!open) return null;

  const handleCopy = async () => {
    const ok = await copyTextSafely(shareText);
    if (ok) {
      setCopied(true);
      setCopyFailed(false);
      setTimeout(() => setCopied(false), 3200);
    } else {
      setCopyFailed(true);
    }
  };

  const handleDownloadJson = () => {
    const today = new Date().toISOString().slice(0, 10);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumei-acp-backup-${today}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPasteInput(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmRestore = () => {
    if (!parsedResult || !parsedResult.ok) return;
    onImport(parsedResult.progress);
    setPasteInput('');
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-fade"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] max-h-[88vh] overflow-y-auto bg-[#FFFDF9] rounded-t-3xl sm:rounded-3xl border-t-2 sm:border-2 border-[#FFD7B3] shadow-2xl p-5 pb-6 animate-sheet-up space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#D96B1B] bg-[#FFF3DF] px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> 微信备考防丢失助手
            </div>
            <h2 className="text-[18px] font-extrabold text-[#3D2C20] mt-1">
              学习存档备份与恢复
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="w-8 h-8 rounded-full bg-[#F5ECE2] text-[#7C6554] flex items-center justify-center active:scale-95 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F4E7D7]">
          <button
            type="button"
            onClick={() => setTab('export')}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'export'
                ? 'bg-white text-[#E86F20] shadow-xs'
                : 'text-[#877160]'
            }`}
          >
            <Copy className="w-3.5 h-3.5" /> 导出给微信助手
          </button>
          <button
            type="button"
            onClick={() => setTab('restore')}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'restore'
                ? 'bg-white text-[#D64572] shadow-xs'
                : 'text-[#877160]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" /> 粘贴口令恢复
          </button>
        </div>

        {tab === 'export' ? (
          <div className="space-y-3.5">
            {/* Live Study Report Preview */}
            <div className="rounded-2xl p-3.5 bg-gradient-to-br from-[#FFF8E6] via-[#FFFDF8] to-[#FFF1F6] border border-[#FFE1BA] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-[#3D2C20] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF8C42]" /> 今日学习战报预览
                </span>
                <span className="font-extrabold text-[#E86F20]">
                  {currentLevel.icon} Lv.{currentLevel.level} {currentLevel.title}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl bg-white/90 border border-[#F4E4D1] py-2 px-1">
                  <div className="text-[10px] text-[#8E7766] font-semibold">胡萝卜 / 打卡</div>
                  <div className="text-xs font-extrabold text-[#3D2C20] mt-0.5">
                    🥕{progress.carrots} · {progress.streakDays}天
                  </div>
                </div>
                <div className="rounded-xl bg-white/90 border border-[#F4E4D1] py-2 px-1">
                  <div className="text-[10px] text-[#8E7766] font-semibold">考点 / 题库</div>
                  <div className="text-xs font-extrabold text-[#3D2C20] mt-0.5">
                    {progress.readCards.length}/{totalCardsCount} · {progress.solvedQuizzes.length}/{totalQuizzesCount}
                  </div>
                </div>
                <div className="rounded-xl bg-white/90 border border-[#F4E4D1] py-2 px-1">
                  <div className="text-[10px] text-[#8E7766] font-semibold">模考 / 勋章</div>
                  <div className="text-xs font-extrabold text-[#3D2C20] mt-0.5">
                    {progress.bestMockScore}分 · {progress.unlockedBadges.length}/{GAMIFICATION.badges.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Full Share Text Box */}
            <div>
              <div className="text-[11px] font-bold text-[#8E7766] mb-1">
                完整存档文本（含战报 + 加密口令，直接发给「微信文件传输助手」）：
              </div>
              <textarea
                readOnly
                value={shareText}
                rows={5}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-2xl bg-[#FAF4EC] border border-[#EEDCC8] p-3 text-[11.5px] leading-relaxed text-[#5A4434] font-mono resize-none focus:outline-none focus:border-[#FF9F43]"
              />
            </div>

            {/* Primary Copy Button */}
            <button
              type="button"
              onClick={handleCopy}
              className={`w-full py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                copied ? 'btn-chunky-green' : 'btn-chunky-orange'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4.5 h-4.5" /> 已复制！去粘贴发给「文件传输助手」
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> 一键复制战报与存档（发给文件传输助手）
                </>
              )}
            </button>

            {copyFailed && (
              <div className="text-xs text-[#C93B62] bg-[#FFF0F4] border border-[#FFCAD6] rounded-xl px-3 py-2">
                当前浏览器限制自动复制，请长按上方文本框全选复制即可~
              </div>
            )}

            {/* Secondary JSON Download */}
            <button
              type="button"
              onClick={handleDownloadJson}
              className="w-full py-2.5 rounded-2xl bg-white border border-[#EEDCC8] text-[#6E5645] text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <Download className="w-3.5 h-3.5" /> 下载 JSON 备份文件（可选）
            </button>

            {/* Reassurance Note */}
            <div className="rounded-2xl bg-[#FBF5EC] border border-[#F1E2CF] p-3 text-[11.5px] text-[#7C6554] leading-relaxed">
              <strong className="text-[#3D2C20]">💡 存档安全说明：</strong>
              你的学习进度平时会自动保存在微信本地缓存中，正常关闭重开不会丢失；每天学完顺手点一次上方复制发给「微信文件传输助手」，即使换手机、清理微信缓存或未来版本升级，也能 1 秒完整找回全部进度！
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-[#7C6554]">
                  粘贴从「微信文件传输助手」复制的整条消息：
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-extrabold text-[#D96B1B] inline-flex items-center gap-1"
                >
                  <FileJson className="w-3.5 h-3.5" /> 导入 JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json,text/plain"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </div>
              <textarea
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                rows={5}
                placeholder="直接长按粘贴整条微信存档消息（带前面的战报文字也没关系，系统会自动识别 LUMEI-ACP-V1: 口令）..."
                className="w-full rounded-2xl bg-white border-2 border-[#F0DEC7] p-3 text-xs leading-relaxed text-[#3D2C20] resize-none focus:outline-none focus:border-[#FF8C42]"
              />
            </div>

            {/* Live Validation Preview */}
            {parsedResult && (
              parsedResult.ok ? (
                <div className="rounded-2xl p-3.5 bg-[#EEFAF3] border-2 border-[#A7E6C1] space-y-2 animate-pop-in">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#1E7E45] flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4" /> 存档校验通过，可安全恢复
                    </span>
                    {parsedResult.preview.exportDate && (
                      <span className="text-[11px] font-bold text-[#24A159]">
                        存档日：{parsedResult.preview.exportDate}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                    <div className="rounded-xl bg-white/90 py-1.5 px-1">
                      <div className="text-[#7C6554]">胡萝卜</div>
                      <div className="font-extrabold text-[#E86F20]">
                        🥕 {parsedResult.preview.carrots}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/90 py-1.5 px-1">
                      <div className="text-[#7C6554]">通关 / 答题</div>
                      <div className="font-extrabold text-[#3D2C20]">
                        {parsedResult.preview.clearedCount}/{STAGES.length}关 · {parsedResult.preview.solvedCount}题
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/90 py-1.5 px-1">
                      <div className="text-[#7C6554]">模考 / 勋章</div>
                      <div className="font-extrabold text-[#3D2C20]">
                        {parsedResult.preview.bestMockScore}分 · {parsedResult.preview.badgeCount}枚
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl p-3 bg-[#FFF2F5] border border-[#FFCAD6] flex items-start gap-2 text-xs text-[#C03054] animate-pop-in">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{parsedResult.error}</span>
                </div>
              )
            )}

            <button
              type="button"
              disabled={!parsedResult || !parsedResult.ok}
              onClick={handleConfirmRestore}
              className={`w-full py-3.5 rounded-2xl text-sm font-extrabold transition-all ${
                parsedResult && parsedResult.ok
                  ? 'btn-chunky-pink'
                  : 'bg-[#F0E4D6] text-[#A89280] cursor-not-allowed'
              }`}
            >
              确认恢复这份学习存档
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
