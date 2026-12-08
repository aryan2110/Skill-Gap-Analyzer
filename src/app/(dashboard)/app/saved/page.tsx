import { redirect } from "next/navigation";

export default function LegacySavedRedirect() {
  redirect("/courses");
}
