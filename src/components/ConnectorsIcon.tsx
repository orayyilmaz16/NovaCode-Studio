/**
 * Bağlayıcılar ve eklentiler simgesi (özgün çizim): bir uygulama karesi ile bir eklenti parçası birbirine bağlanır.
 * Tek renk (currentColor), düz çizgi; boyuta göre ölçeklenir.
 */
export function ConnectorsIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="3" y="3.5" width="8.5" height="8.5" rx="2.4" />
      <path d="M12.5 18.2h3.1a2.4 2.4 0 0 0 2.4-2.4v-3.1" />
      <circle cx="17.2" cy="19" r="2.6" />
      <circle cx="19.6" cy="6.2" r="2.6" />
      <path d="M11.5 7.7h5.5" />
    </svg>
  );
}
