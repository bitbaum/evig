/**
 * Display helpers shared by every timecard-list surface.
 *
 * Extracted after the timecard rebuild left three copies of the same
 * formatPeriod() and two copies of the same status→icon mapping in
 * TimecardHistorySidebar (member view), TeamProfileTimecardsTab
 * (admin profile view), and TimecardApprovalsClient (admin queue).
 * Rule of Three: third copy is the cutoff.
 */

import { CheckCircle2, Clock, AlertCircle, Edit3, type LucideIcon } from 'lucide-react';
/**
 * Map timecard status → lucide icon.
 *
 * Kept as a plain object rather than a per-status component lookup
 * function so callers can `const Icon = TIMECARD_STATUS_ICONS[status] ?? Clock`
 * and render the JSX themselves.
 */
export const TIMECARD_STATUS_ICONS: Record<string, LucideIcon> = {
  draft: Edit3,
  submitted: Clock,
  approved: CheckCircle2,
  rejected: AlertCircle,
};
