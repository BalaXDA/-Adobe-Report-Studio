export function StudioLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">
      <path d="M144 256H27.598L144 139.598V256ZM256 207.5 200 256V56H0L48 0h208v207.5ZM0 204.402V112h92.402L0 204.402Z" />
    </svg>
  );
}
