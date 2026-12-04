import type { Metadata } from "next";
import { ResultView } from "./ResultView";

export const metadata: Metadata = { title: "Your results" };

export default function ResultPage() {
  return <ResultView />;
}
