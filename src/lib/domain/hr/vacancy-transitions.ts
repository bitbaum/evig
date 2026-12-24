import {
  VACANCY_TRANSITIONS,
  vacancyAcceptsApplications,
  type VacancyStatus,
} from '@/config/hr-vacancies';

export function canTransitionVacancy(from: VacancyStatus, to: VacancyStatus): boolean {
  return VACANCY_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canApplyToVacancy(
  status: VacancyStatus,
  deadline: string | null | undefined,
): boolean {
  if (!vacancyAcceptsApplications(status)) return false;
  if (!deadline) return true;
  return new Date(deadline) > new Date();
}
