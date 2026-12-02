import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  RotateCcw,
  Save,
  Search,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useTextOverrides } from '../config/TextOverridesContext';
import {
  TEXT_DEFAULTS_MAP,
  TEXT_REGISTRY,
  TEXT_SECTIONS,
  TextFieldDefinition,
  TextSectionId,
} from '../config/textRegistry';
import { TextOverridesMap } from '../services/firestoreService';
import { verifyOrganizerPasscode } from '../utils/organizerAuth';

interface TextEditorViewProps {
  isUnlocked: boolean;
  onAuthenticated: () => void;
  onLock: () => void;
  onBackToApp: () => void;
}

type FilterSection = 'all' | TextSectionId;

interface SubGroupBlock {
  id: string;
  section: TextSectionId;
  title: string;
  meta?: string;
  fields: TextFieldDefinition[];
}

function formatSavedTime(ms: number | null): string {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const TextEditorView: React.FC<TextEditorViewProps> = ({
  isUnlocked,
  onAuthenticated,
  onLock,
  onBackToApp,
}) => {
  const {
    overrides: liveOverrides,
    updatedAt,
    syncError,
    effectiveBrand,
    saveOverrides,
    resetAllOverrides,
  } = useTextOverrides();

  // ---- Passcode Unlock State (when locked) ----
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const passcodeInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isUnlocked) {
      passcodeInputRef.current?.focus();
    }
  }, [isUnlocked]);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setAuthError('Enter the organiser passcode to unlock the text editor.');
      passcodeInputRef.current?.focus();
      return;
    }

    setIsVerifying(true);
    setAuthError(null);
    try {
      const valid = await verifyOrganizerPasscode(passcode);
      if (valid) {
        setPasscode('');
        onAuthenticated();
      } else {
        setAuthError('Incorrect organiser passcode. Please try again.');
        setPasscode('');
        passcodeInputRef.current?.focus();
      }
    } catch {
      setAuthError('Unable to verify passcode right now. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // ---- Draft State & Dirty Tracking ----
  const [draftEdits, setDraftEdits] = useState<TextOverridesMap>({});
  const [activeSection, setActiveSection] = useState<FilterSection>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());

  const [isSaving, setIsSaving] = useState(false);
  const [isResettingAll, setIsResettingAll] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [confirmLeaveUnsaved, setConfirmLeaveUnsaved] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const getLiveValue = (key: string): string => {
    if (Object.prototype.hasOwnProperty.call(liveOverrides, key)) {
      return liveOverrides[key];
    }
    return TEXT_DEFAULTS_MAP[key] ?? '';
  };

  const getDraftValue = (key: string): string => {
    if (Object.prototype.hasOwnProperty.call(draftEdits, key)) {
      return draftEdits[key];
    }
    return getLiveValue(key);
  };

  const isKeyDirty = (key: string): boolean => {
    return Object.prototype.hasOwnProperty.call(draftEdits, key) && draftEdits[key] !== getLiveValue(key);
  };

  const unsavedCount = useMemo(() => {
    let count = 0;
    for (const key of Object.keys(draftEdits)) {
      if (draftEdits[key] !== getLiveValue(key)) {
        count += 1;
      }
    }
    return count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftEdits, liveOverrides]);

  const activeOverrideCount = useMemo(() => {
    let count = 0;
    for (const field of TEXT_REGISTRY) {
      if (getDraftValue(field.key) !== field.defaultValue) {
        count += 1;
      }
    }
    return count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftEdits, liveOverrides]);

  const liveOverrideCount = useMemo(() => {
    let count = 0;
    for (const field of TEXT_REGISTRY) {
      if (getLiveValue(field.key) !== field.defaultValue) {
        count += 1;
      }
    }
    return count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveOverrides]);

  const handleFieldChange = (key: string, nextValue: string) => {
    setFeedbackBanner(null);
    setConfirmLeaveUnsaved(false);
    setConfirmResetAll(false);
    setDraftEdits((prev) => {
      const liveVal = getLiveValue(key);
      if (nextValue === liveVal) {
        if (!Object.prototype.hasOwnProperty.call(prev, key)) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: nextValue };
    });
  };

  const handleResetField = (field: TextFieldDefinition) => {
    handleFieldChange(field.key, field.defaultValue);
  };

  const handleDiscardUnsaved = () => {
    setDraftEdits({});
    setConfirmLeaveUnsaved(false);
    setFeedbackBanner(null);
  };

  const handleSaveChanges = async () => {
    if (unsavedCount === 0 || isSaving) return;
    setIsSaving(true);
    setFeedbackBanner(null);
    setConfirmLeaveUnsaved(false);
    setConfirmResetAll(false);

    try {
      const merged: TextOverridesMap = { ...liveOverrides };
      for (const [key, value] of Object.entries(draftEdits)) {
        if (value === TEXT_DEFAULTS_MAP[key]) {
          delete merged[key];
        } else {
          merged[key] = value;
        }
      }

      const result = await saveOverrides(merged);
      setDraftEdits({});

      if (result.syncedToCloud) {
        setFeedbackBanner({
          type: 'success',
          message: 'Changes saved and synced live across all connected devices.',
        });
      } else {
        setFeedbackBanner({
          type: 'warning',
          message:
            result.syncReason ||
            'Changes saved on this device, but cloud sync is temporarily paused.',
        });
      }
    } catch (err) {
      setFeedbackBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save changes.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetAll = async () => {
    if (isResettingAll) return;
    setIsResettingAll(true);
    setFeedbackBanner(null);
    setConfirmResetAll(false);
    setConfirmLeaveUnsaved(false);

    try {
      const result = await resetAllOverrides();
      setDraftEdits({});

      if (result.syncedToCloud) {
        setFeedbackBanner({
          type: 'success',
          message: 'All text reset to original defaults and synced live.',
        });
      } else {
        setFeedbackBanner({
          type: 'warning',
          message:
            result.syncReason ||
            'All text reset locally, but cloud sync is temporarily paused.',
        });
      }
    } catch (err) {
      setFeedbackBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to reset text defaults.',
      });
    } finally {
      setIsResettingAll(false);
    }
  };

  const handleBackClick = () => {
    if (unsavedCount > 0) {
      setConfirmLeaveUnsaved(true);
      return;
    }
    onBackToApp();
  };

  const toggleGroupCollapse = (groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  // ---- Filtered Sections & Sub-Groups ----
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const groupedBlocks = useMemo(() => {
    const blocksBySection = new Map<TextSectionId, SubGroupBlock[]>();

    for (const section of TEXT_SECTIONS) {
      if (activeSection !== 'all' && activeSection !== section.id) continue;

      const sectionFields = TEXT_REGISTRY.filter((field) => field.section === section.id);
      const groupMap = new Map<string, SubGroupBlock>();

      for (const field of sectionFields) {
        const draftVal = getDraftValue(field.key);
        const isModified = draftVal !== field.defaultValue || isKeyDirty(field.key);

        if (modifiedOnly && !isModified) continue;

        if (normalizedQuery) {
          const haystack = [
            field.label,
            field.key,
            field.subGroupTitle || '',
            field.subGroupMeta || '',
            field.defaultValue,
            draftVal,
            section.title,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(normalizedQuery)) continue;
        }

        const gId = field.subGroupId || `${section.id}-default`;
        let group = groupMap.get(gId);
        if (!group) {
          // For agenda sessions, reflect live/draft time & title in the card header
          let dynamicTitle = field.subGroupTitle || section.title;
          let dynamicMeta = field.subGroupMeta;
          if (section.id === 'agenda' && gId.startsWith('agenda-')) {
            const sessionId = gId.replace('agenda-', '');
            const draftTitle = getDraftValue(`session.${sessionId}.title`);
            const draftStart = getDraftValue(`session.${sessionId}.time`);
            const draftEnd = getDraftValue(`session.${sessionId}.endTime`);
            if (draftTitle) dynamicTitle = draftTitle;
            if (draftStart || draftEnd) {
              const trackPart = field.subGroupMeta?.split('·')[1]?.trim();
              dynamicMeta = trackPart
                ? `${draftStart} – ${draftEnd} · ${trackPart}`
                : `${draftStart} – ${draftEnd}`;
            }
          } else if (section.id === 'speakers' && gId.startsWith('speaker-')) {
            const speakerId = gId.replace('speaker-', '');
            const draftName = getDraftValue(`speaker.${speakerId}.name`);
            const draftSession = getDraftValue(`speaker.${speakerId}.sessionTitle`);
            if (draftName) dynamicTitle = draftName;
            if (draftSession) dynamicMeta = draftSession;
          }

          group = {
            id: gId,
            section: section.id,
            title: dynamicTitle,
            meta: dynamicMeta,
            fields: [],
          };
          groupMap.set(gId, group);
        }
        group.fields.push(field);
      }

      const blocks = Array.from(groupMap.values());
      if (blocks.length > 0) {
        blocksBySection.set(section.id, blocks);
      }
    }

    return blocksBySection;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, modifiedOnly, normalizedQuery, draftEdits, liveOverrides]);

  const totalMatchedFields = useMemo(() => {
    let total = 0;
    groupedBlocks.forEach((blocks) => {
      blocks.forEach((b) => {
        total += b.fields.length;
      });
    });
    return total;
  }, [groupedBlocks]);

  const accentColor = effectiveBrand.colors.primaryAccent;

  // ============================================================================
  // LOCKED VIEW (Organiser Passcode Gate)
  // ============================================================================
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-neutral-100 flex flex-col items-center justify-center p-4 text-black selection:bg-[#E5007D] selection:text-white">
        <div className="w-full max-w-sm space-y-4">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={onBackToApp}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-neutral-200 text-xs font-bold text-neutral-700 hover:text-black hover:border-neutral-400 transition-colors whitespace-nowrap shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Back to App</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-neutral-200 overflow-hidden">
            <div className="px-6 pt-6 pb-4 border-b border-neutral-100 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-black flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <h1 className="text-base font-black tracking-tight text-black leading-tight">
                  Live Text Editor
                </h1>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Organiser passcode required
                </p>
              </div>
            </div>

            <form onSubmit={handlePasscodeSubmit} className="p-6 space-y-4">
              <p className="text-xs text-neutral-600 leading-relaxed">
                Enter the event organiser passcode to edit live conference copy, speaker names, and running order times.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="text-edit-passcode-input"
                  className="block text-xs font-bold text-neutral-800"
                >
                  Organiser Passcode
                </label>
                <div className="relative flex items-center">
                  <input
                    ref={passcodeInputRef}
                    id="text-edit-passcode-input"
                    type={showPasscode ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    autoComplete="current-password"
                    placeholder="Enter passcode"
                    className={`w-full min-h-[44px] pl-3.5 pr-12 py-2.5 text-sm font-semibold rounded-xl border bg-white text-black placeholder:text-neutral-400 placeholder:font-normal focus:outline-none focus:ring-2 transition-colors ${
                      authError
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-neutral-300 focus:border-black focus:ring-neutral-200'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    className="absolute right-0.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-neutral-500 hover:text-black transition-colors"
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-800"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span className="font-medium leading-snug">{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-full text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap"
                style={{ backgroundColor: accentColor }}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>{isVerifying ? 'Checking...' : 'Unlock Text Editor'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // UNLOCKED LIVE TEXT EDITOR SCREEN
  // ============================================================================
  return (
    <div className="min-h-screen bg-neutral-100 text-black selection:bg-[#E5007D] selection:text-white pb-28">
      {/* Sticky Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-3xl mx-auto px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleBackClick}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-bold text-black transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Back to App</span>
            </button>

            <div className="min-w-0 text-center hidden sm:block">
              <h1 className="text-sm font-black tracking-tight text-black truncate">
                Live Text Editor
              </h1>
              <div className="text-[11px] text-neutral-500 tabular-nums">
                {activeOverrideCount} custom
                {unsavedCount > 0 ? (
                  <>
                    {' · '}
                    <span className="font-bold text-[#E5007D]">{unsavedCount} unsaved</span>
                  </>
                ) : updatedAt ? (
                  <> · Saved {formatSavedTime(updatedAt)}</>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={onLock}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-bold text-neutral-700 hover:text-black transition-colors whitespace-nowrap shrink-0"
              title="Lock organiser session"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Lock</span>
            </button>
          </div>

          {/* Mobile Title Row */}
          <div className="sm:hidden flex items-baseline justify-between gap-2 pt-0.5">
            <h1 className="text-base font-black tracking-tight text-black">
              Live Text Editor
            </h1>
            <span className="text-[11px] text-neutral-500 tabular-nums whitespace-nowrap">
              {activeOverrideCount} custom
              {unsavedCount > 0 ? (
                <>
                  {' · '}
                  <span className="font-bold text-[#E5007D]">{unsavedCount} unsaved</span>
                </>
              ) : null}
            </span>
          </div>

          {/* Inline Leave Confirmation (if unsaved changes exist) */}
          {confirmLeaveUnsaved && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950"
            >
              <span className="font-semibold">
                Leave with {unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmLeaveUnsaved(false)}
                  className="min-h-[36px] px-3 py-1.5 rounded-full border border-amber-300 bg-white text-xs font-bold text-neutral-800 hover:bg-neutral-50 whitespace-nowrap"
                >
                  Stay
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftEdits({});
                    setConfirmLeaveUnsaved(false);
                    onBackToApp();
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-black text-white text-xs font-bold hover:bg-neutral-800 whitespace-nowrap"
                >
                  Discard &amp; Leave
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-5">
        {/* Sync / Save Feedback Banners */}
        {syncError && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900"
          >
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{syncError}</span>
          </div>
        )}

        {feedbackBanner && (
          <div
            role="status"
            className={`flex items-start justify-between gap-2.5 rounded-2xl border px-4 py-3 text-xs ${
              feedbackBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : feedbackBanner.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {feedbackBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    feedbackBanner.type === 'warning' ? 'text-amber-700' : 'text-red-600'
                  }`}
                />
              )}
              <span className="font-medium leading-relaxed">{feedbackBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Dismiss notification"
              className="text-neutral-500 hover:text-black shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Search & Section Filter Card */}
        <section className="bg-white rounded-3xl border border-neutral-200 p-4 space-y-3 shadow-xs">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search speaker names, session titles, times, or copy..."
                aria-label="Filter editable text fields"
                className="w-full min-h-[44px] pl-10 pr-10 py-2 text-sm rounded-2xl border border-neutral-300 bg-white text-black placeholder:text-neutral-400 focus:outline-none focus:border-black transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-1 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-neutral-400 hover:text-black"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setModifiedOnly((prev) => !prev)}
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                modifiedOnly
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:border-black hover:text-black'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Modified Only</span>
              {activeOverrideCount > 0 && (
                <span className="tabular-nums opacity-80">({activeOverrideCount})</span>
              )}
            </button>
          </div>

          {/* Section Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setActiveSection('all')}
              className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                activeSection === 'all'
                  ? 'bg-black text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:text-black'
              }`}
            >
              All Sections
            </button>
            {TEXT_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  activeSection === sec.id
                    ? 'bg-black text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:text-black'
                }`}
              >
                {sec.shortTitle}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1 border-t border-neutral-100">
            <span className="tabular-nums">
              Showing {totalMatchedFields} of {TEXT_REGISTRY.length} editable fields
            </span>
            <span>Edits publish when you click Save Changes</span>
          </div>
        </section>

        {/* Empty Filter Result */}
        {totalMatchedFields === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-neutral-300 p-10 text-center space-y-3">
            <div className="text-sm font-bold text-black">
              {modifiedOnly
                ? 'No customised text fields match your filter'
                : 'No editable text fields match your search'}
            </div>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Try clearing your search query or switching back to all sections.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-neutral-300 bg-white text-xs font-bold text-black hover:bg-neutral-50 whitespace-nowrap"
                >
                  Clear Search
                </button>
              )}
              {modifiedOnly && (
                <button
                  type="button"
                  onClick={() => setModifiedOnly(false)}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-black text-white text-xs font-bold hover:bg-neutral-800 whitespace-nowrap"
                >
                  Show All Fields
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Grouped Sections */
          <div className="space-y-7">
            {TEXT_SECTIONS.map((section) => {
              const blocks = groupedBlocks.get(section.id);
              if (!blocks || blocks.length === 0) return null;

              return (
                <section key={section.id} className="space-y-3">
                  <div className="px-1">
                    <h2 className="text-base font-black tracking-tight text-black">
                      {section.title}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">{section.description}</p>
                  </div>

                  <div className="space-y-3">
                    {blocks.map((block) => {
                      const isCollapsed = collapsedGroups.has(block.id) && !normalizedQuery;
                      const blockModifiedCount = block.fields.filter(
                        (f) => getDraftValue(f.key) !== f.defaultValue
                      ).length;
                      const blockUnsavedCount = block.fields.filter((f) => isKeyDirty(f.key)).length;

                      return (
                        <div
                          key={block.id}
                          className="bg-white rounded-3xl border border-neutral-200 shadow-xs overflow-hidden"
                        >
                          {/* Sub-Group Collapsible Header */}
                          <button
                            type="button"
                            onClick={() => toggleGroupCollapse(block.id)}
                            className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left bg-neutral-50/70 hover:bg-neutral-100/70 transition-colors border-b border-neutral-100"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-black truncate">
                                {block.title}
                              </div>
                              <div className="text-[11px] text-neutral-500 flex items-center gap-1.5 flex-wrap mt-0.5 tabular-nums">
                                {block.meta && <span>{block.meta}</span>}
                                {block.meta && (blockModifiedCount > 0 || blockUnsavedCount > 0) && (
                                  <span>·</span>
                                )}
                                {blockModifiedCount > 0 && (
                                  <span className="font-semibold text-emerald-700">
                                    {blockModifiedCount} custom
                                  </span>
                                )}
                                {blockUnsavedCount > 0 && (
                                  <>
                                    {blockModifiedCount > 0 && <span>·</span>}
                                    <span className="font-bold text-[#E5007D]">
                                      {blockUnsavedCount} unsaved
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />
                            )}
                          </button>

                          {/* Fields Grid */}
                          {!isCollapsed && (
                            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {block.fields.map((field) => {
                                const value = getDraftValue(field.key);
                                const isDirty = isKeyDirty(field.key);
                                const isCustom = value !== field.defaultValue;

                                return (
                                  <div
                                    key={field.key}
                                    className={`space-y-1.5 ${
                                      field.compactHalf ? 'sm:col-span-1' : 'sm:col-span-2'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <label
                                        htmlFor={`field-${field.key}`}
                                        className="text-xs font-bold text-neutral-800 flex items-center gap-1.5 min-w-0"
                                      >
                                        <span className="truncate">{field.label}</span>
                                        {isDirty ? (
                                          <span className="text-[11px] font-bold text-[#E5007D] shrink-0">
                                            · Unsaved
                                          </span>
                                        ) : isCustom ? (
                                          <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                                            · Custom
                                          </span>
                                        ) : null}
                                      </label>

                                      {isCustom && (
                                        <button
                                          type="button"
                                          onClick={() => handleResetField(field)}
                                          className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-500 hover:text-black transition-colors whitespace-nowrap shrink-0 py-0.5"
                                          title="Reset this field to its default text"
                                        >
                                          <RotateCcw className="w-3 h-3 shrink-0" />
                                          <span>Reset</span>
                                        </button>
                                      )}
                                    </div>

                                    {field.multiline ? (
                                      <textarea
                                        id={`field-${field.key}`}
                                        rows={3}
                                        value={value}
                                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white text-black focus:outline-none focus:ring-2 transition-colors resize-y leading-relaxed ${
                                          isDirty
                                            ? 'border-[#E5007D] focus:ring-[#E5007D]/20'
                                            : 'border-neutral-300 focus:border-black focus:ring-neutral-200'
                                        }`}
                                      />
                                    ) : (
                                      <input
                                        id={`field-${field.key}`}
                                        type="text"
                                        value={value}
                                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        className={`w-full min-h-[42px] px-3.5 py-2 text-sm rounded-xl border bg-white text-black focus:outline-none focus:ring-2 transition-colors ${
                                          isDirty
                                            ? 'border-[#E5007D] focus:ring-[#E5007D]/20'
                                            : 'border-neutral-300 focus:border-black focus:ring-neutral-200'
                                        }`}
                                      />
                                    )}

                                    {isCustom && (
                                      <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">
                                        Default: {field.defaultValue || '(empty)'}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Sticky Bottom Save & Reset Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-neutral-200 shadow-lg">
        <div className="max-w-3xl mx-auto px-4 py-3">
          {confirmResetAll ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="text-xs font-bold text-black">
                Reset all custom text back to defaults across all devices?
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  disabled={isResettingAll}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-neutral-300 bg-white text-xs font-bold text-neutral-800 hover:bg-neutral-50 whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  disabled={isResettingAll}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                >
                  {isResettingAll ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{isResettingAll ? 'Resetting...' : 'Confirm Reset All'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                {unsavedCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleDiscardUnsaved}
                    disabled={isSaving}
                    className="min-h-[40px] px-3.5 py-2 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-700 whitespace-nowrap"
                  >
                    Discard
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  disabled={isSaving || (liveOverrideCount === 0 && unsavedCount === 0)}
                  className="min-h-[40px] px-3.5 py-2 rounded-full border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-bold text-neutral-700 hover:text-black disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset All</span>
                </button>
              </div>

              <div className="flex items-center gap-3 ml-auto">
                <span className="hidden sm:inline text-xs text-neutral-500 tabular-nums whitespace-nowrap">
                  {unsavedCount > 0
                    ? `${unsavedCount} unsaved ${unsavedCount === 1 ? 'change' : 'changes'}`
                    : 'All changes saved'}
                </span>

                <button
                  type="button"
                  onClick={handleSaveChanges}
                  disabled={unsavedCount === 0 || isSaving}
                  className="min-h-[44px] px-5 py-2.5 rounded-full text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                  style={{ backgroundColor: accentColor }}
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Save className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isSaving
                      ? 'Saving...'
                      : unsavedCount > 0
                      ? `Save Changes (${unsavedCount})`
                      : 'Save Changes'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
