/**
 * PremiumGate — disabled during open beta.
 * All users have full access. Simply renders children.
 * Restore gate logic here when billing is activated.
 */
export default function PremiumGate({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
