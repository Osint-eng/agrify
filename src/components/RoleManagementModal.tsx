import React, { useEffect, useState } from 'react';
import { Loader2, Shield, X } from 'lucide-react';
import { UserProfile, UserRole, listAllUsers, updateUserRole } from '../lib/farmService';
import { BOOTSTRAP_ADMIN_EMAIL } from '../lib/firebase';

interface RoleManagementModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const RoleManagementModal: React.FC<RoleManagementModalProps> = ({
  open,
  onClose,
  onNotify,
}) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingUid, setSavingUid] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    listAllUsers()
      .then((list) => {
        if (active) setUsers(list);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load users.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const handleRoleChange = async (user: UserProfile, nextRole: UserRole) => {
    setSavingUid(user.uid);
    try {
      await updateUserRole(user.uid, nextRole);
      setUsers((prev) => prev.map((u) => (u.uid === user.uid ? { ...u, role: nextRole } : u)));
      onNotify(`Updated ${user.email} to ${nextRole}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role.');
    } finally {
      setSavingUid(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Manage user roles"
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            <div>
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                Team Roles &amp; Access
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Assign viewer (read-only) or editor (create/import) permissions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role manager"
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {error && (
          <div className="p-3 rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-xs break-words">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading users…
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {users.length === 0 ? (
              <p className="p-6 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No registered users yet.
              </p>
            ) : (
              users.map((u) => {
                const isAdmin = u.email === BOOTSTRAP_ADMIN_EMAIL;
                return (
                  <div key={u.uid} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {u.displayName}
                      </div>
                      <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {u.email}
                      </div>
                    </div>
                    <select
                      aria-label={`Role for ${u.email}`}
                      disabled={isAdmin || savingUid === u.uid}
                      value={isAdmin ? 'editor' : u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                      className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium px-3 py-1.5 disabled:opacity-60"
                    >
                      <option value="viewer">Viewer (read-only)</option>
                      <option value="editor">Editor (read &amp; write)</option>
                    </select>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
