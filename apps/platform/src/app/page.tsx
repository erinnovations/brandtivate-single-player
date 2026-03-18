import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default async function Home() {
  await connection();
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const orgs = await clerkAdapter.listUserOrgs(session.userId);

  if (orgs.length === 0) {
    redirect("/org/create");
  }

  const activeOrg = session.orgSlug
    ? orgs.find((o) => o.slug === session.orgSlug)
    : orgs[0];
  const targetSlug = activeOrg?.slug ?? orgs[0]?.slug;

  if (targetSlug) {
    redirect(`/org/${targetSlug}/projects`);
  }

  redirect("/org/create");
}
