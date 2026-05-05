import { format } from 'date-fns';

/**
 * Logic to calculate Angkatan (Batch) based on current year and semester.
 * Angkatan 28 is the first batch (Year 12 in 2026).
 * School year starts in June.
 */
export function getBatchInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12

  // School year 2025/2026:
  // June 2025 - May 2026
  // In April 2026:
  // Grade 12 (3rd Year) is Angkatan 28
  // Grade 11 (2nd Year) is Angkatan 29
  // Grade 10 (1st Year) is Angkatan 30
  
  // Base batch (Angkatan 28 graduated/leaving in mid-2026)
  const currentSeniorBatch = 28 + (year - 2026) + (month >= 6 ? 1 : 0);
  
  return {
    grade12: currentSeniorBatch,
    grade11: currentSeniorBatch + 1,
    grade10: currentSeniorBatch + 2,
    schoolYear: month >= 6 ? `${year}/${year + 1}` : `${year - 1}/${year}`,
    semester: month >= 7 || month <= 1 ? 1 : 2 // Rough estimate: July-Dec = 1, Jan-June = 2
  };
}
