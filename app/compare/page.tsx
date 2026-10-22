import { CompareScreen } from "@/components/CompareScreen";
import { SessionGuard } from "@/components/SessionGuard";

export default function ComparePage() {
  return (
    <SessionGuard>
      <CompareScreen />
    </SessionGuard>
  );
}
