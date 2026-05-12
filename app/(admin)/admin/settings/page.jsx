import {
  AccountSettingsView,
  buildAccountSettingsMetadata,
} from "@/components/settings/AccountSettingsView";

export async function generateMetadata() {
  return buildAccountSettingsMetadata();
}

export default async function Page() {
  return <AccountSettingsView />;
}
