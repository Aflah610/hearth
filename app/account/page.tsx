import type { Metadata } from "next";
import { AccountView } from "./AccountView";

export const metadata: Metadata = { title: "Your data" };

export default function AccountPage() {
  return <AccountView />;
}
