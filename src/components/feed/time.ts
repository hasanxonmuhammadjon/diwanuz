export function timeAgo(iso: string): string {
  const sec = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return "hozirgina";
  if (sec < 3600) return `${Math.floor(sec / 60)} daqiqa oldin`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} soat oldin`;
  if (sec < 86400 * 30) return `${Math.floor(sec / 86400)} kun oldin`;
  return new Date(iso).toLocaleDateString("uz-UZ");
}
