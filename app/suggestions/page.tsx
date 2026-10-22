import { SuggestionsScreen } from "@/components/SuggestionsScreen";
import { SessionGuard } from "@/components/SessionGuard";

export default function SuggestionsPage() {
  return (
    <SessionGuard>
      <SuggestionsScreen />
    </SessionGuard>
  );
}
