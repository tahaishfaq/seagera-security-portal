import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Seagera Security Portal",
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <Card className="w-full max-w-lg border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Seagera Security Portal</CardTitle>
          <CardDescription>
            Central operations hub — authentication and modules ship in upcoming
            phases.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/dashboard">Admin (stub)</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/portal/dashboard">Portal (stub)</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
