import { FormEvent, useEffect, useState } from 'react';
import { LogOut, Mail, User, X } from 'lucide-react';
import { GUIDELINE_OPTIONS, STYLE_OPTIONS } from '../data/catalog';
import {
  StylePreferenceId,
  UniversityGuidelineId,
  UserProfile,
} from '../types/stylist';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onSaveProfile: (
    patch: Pick<
      UserProfile,
      | 'displayName'
      | 'faculty'
      | 'defaultGuideline'
      | 'defaultStyle'
      | 'showHijabSuggestions'
    >
  ) => Promise<void>;
  onSignOut: () => Promise<void>;
  onClose: () => void;
}

export function ProfileModal({
  isOpen,
  profile,
  onSaveProfile,
  onSignOut,
  onClose,
}: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [faculty, setFaculty] = useState(profile.faculty);
  const [defaultGuideline, setDefaultGuideline] = useState<UniversityGuidelineId>(
    profile.defaultGuideline
  );
  const [defaultStyle, setDefaultStyle] = useState<StylePreferenceId>(
    profile.defaultStyle
  );
  const [showHijabSuggestions, setShowHijabSuggestions] = useState(
    profile.showHijabSuggestions
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDisplayName(profile.displayName);
      setFaculty(profile.faculty);
      setDefaultGuideline(profile.defaultGuideline);
      setDefaultStyle(profile.defaultStyle);
      setShowHijabSuggestions(profile.showHijabSuggestions);
      setError(null);
    }
  }, [isOpen, profile]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!displayName.trim()) {
      setError('Display name cannot be empty.');
      return;
    }
    setIsSaving(true);
    try {
      await onSaveProfile({
        displayName: displayName.trim(),
        faculty: faculty.trim(),
        defaultGuideline,
        defaultStyle,
        showHijabSuggestions,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="bg-white border border-[#E5E4DF] rounded-xl max-w-md w-full overflow-hidden shadow-xl">
        <div className="flex items-start justify-between gap-4 p-5 border-b border-[#E5E4DF]">
          <div>
            <p className="text-xs font-medium text-[#2B4C3B] inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              Student Profile
            </p>
            <h2
              id="profile-modal-title"
              className="font-display text-xl font-semibold text-[#141413] mt-0.5"
            >
              Manage your campus profile
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="p-1.5 rounded-lg text-[#5C5B57] hover:text-[#141413] hover:bg-[#F3F2EE]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-[#FDF2F4] border border-[#F2CFD6] text-xs text-[#881D38]">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#141413]">
              Signed-In Email
            </label>
            <div className="px-3 py-2 text-xs bg-[#F3F2EE] border border-[#E5E4DF] rounded-lg text-[#494844] flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#2B4C3B] shrink-0" />
              <span className="truncate">{profile.email}</span>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="edit-display-name"
              className="block text-xs font-semibold text-[#141413]"
            >
              Display Name
            </label>
            <input
              id="edit-display-name"
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] rounded-lg outline-none focus:border-[#2B4C3B]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="edit-faculty"
              className="block text-xs font-semibold text-[#141413]"
            >
              Faculty / Programme
            </label>
            <input
              id="edit-faculty"
              type="text"
              maxLength={100}
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] rounded-lg outline-none focus:border-[#2B4C3B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="edit-guideline"
                className="block text-xs font-semibold text-[#141413]"
              >
                Default Dress Code
              </label>
              <select
                id="edit-guideline"
                value={defaultGuideline}
                onChange={(e) =>
                  setDefaultGuideline(e.target.value as UniversityGuidelineId)
                }
                className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] rounded-lg outline-none focus:border-[#2B4C3B]"
              >
                {GUIDELINE_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="edit-style"
                className="block text-xs font-semibold text-[#141413]"
              >
                Default Style
              </label>
              <select
                id="edit-style"
                value={defaultStyle}
                onChange={(e) =>
                  setDefaultStyle(e.target.value as StylePreferenceId)
                }
                className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] rounded-lg outline-none focus:border-[#2B4C3B]"
              >
                {STYLE_OPTIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F6F8F6] border border-[#DCE6DF] cursor-pointer">
            <input
              type="checkbox"
              checked={showHijabSuggestions}
              onChange={(e) => setShowHijabSuggestions(e.target.checked)}
              className="mt-0.5 accent-[#2B4C3B]"
            />
            <span className="text-xs text-[#353532]">
              Show hijab shade &amp; fabric suggestions on outfit cards
            </span>
          </label>

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#ECEBE6]">
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="px-3 py-2 text-xs font-semibold text-[#9E2A4B] hover:bg-[#FDF2F4] rounded-lg inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-[#2B4C3B] hover:bg-[#213B2D] disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
