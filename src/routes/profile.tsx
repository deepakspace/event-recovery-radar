import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Save, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CursorLight } from "@/components/campus/CursorLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVisitorProfile } from "@/hooks/use-visitor-profile";
import { EMPTY_PROFILE, profileSchema } from "@/lib/visitor-profile";

const TITLE = "Your Profile — CampusTrace AI";
const DESCRIPTION = "Manage your CampusTrace name and contact details for lost and found reports.";
export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Profile,
});

function Profile() {
  const { profile, ready, saveProfile } = useVisitorProfile();
  const [draft, setDraft] = useState(EMPTY_PROFILE);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (ready) setDraft(profile); }, [ready, profile]);
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
  function submit(event: FormEvent) {
    event.preventDefault();
    const result = profileSchema.safeParse(draft);
    if (!result.success) { toast.error("Please enter a valid email address."); return; }
    try {
      saveProfile(result.data);
      setSaved(true);
    } catch {
      toast.error("Your browser could not save these details. Please allow browser storage and try again.");
    }
  }
  return (
    <div className="min-h-screen">
      <CursorLight />
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4 sm:px-6">
          <Button asChild variant="outline" size="icon"><Link to="/" aria-label="Back to lost and found"><ArrowLeft /></Link></Button>
          <span className="font-display text-lg font-bold">CampusTrace AI</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="text-sm font-medium text-primary-glow">PERSONAL DETAILS</p>
        <h1 className="mt-2 text-3xl font-bold">Your profile</h1>
        <div className="mt-8 grid gap-8 md:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="border-b border-border pb-6 md:border-b-0 md:border-r md:pr-8">
            <div className="flex size-20 items-center justify-center rounded-full bg-primary/15 font-display text-2xl font-bold text-primary-glow">
              {initials || <UserRound className="size-8" aria-hidden />}
            </div>
            <h2 className="mt-4 break-words text-xl font-semibold">{profile.name || "Campus visitor"}</h2>
            <p className="mt-2 break-words text-sm text-muted-foreground">{profile.email || profile.phone || "No contact details saved"}</p>
            <p className="mt-6 text-xs text-muted-foreground">Saved on this browser only. No sign-in required.</p>
          </aside>
          <form onSubmit={submit} className="space-y-6">
            <div>
              <Label htmlFor="profile-name">Full name</Label>
              <Input id="profile-name" autoComplete="name" maxLength={100} className="mt-2" value={draft.name} onChange={(e) => { setDraft({ ...draft, name: e.target.value }); setSaved(false); }} />
            </div>
            <div>
              <Label htmlFor="profile-email">Email address</Label>
              <Input id="profile-email" type="email" autoComplete="email" maxLength={100} className="mt-2" value={draft.email} onChange={(e) => { setDraft({ ...draft, email: e.target.value }); setSaved(false); }} />
            </div>
            <div>
              <Label htmlFor="profile-phone">Phone number</Label>
              <Input id="profile-phone" type="tel" autoComplete="tel" maxLength={30} className="mt-2" value={draft.phone} onChange={(e) => { setDraft({ ...draft, phone: e.target.value }); setSaved(false); }} />
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
              <Button type="submit" disabled={!ready}><Save /> Save profile</Button>
              {saved && <p role="status" className="flex items-center gap-2 text-sm text-success"><Check className="size-4" />Profile saved</p>}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}