import { SignUp } from "@clerk/nextjs";

export default function SignUpPage({
  searchParams,
}: {
  searchParams: { redirect_url?: string };
}) {
  const redirect = searchParams.redirect_url || "/";
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-ivory px-4 py-16">
      <SignUp
        path="/sign-up"
        routing="path"
        signInUrl="/sign-in"
        fallbackRedirectUrl={redirect}
        forceRedirectUrl={redirect}
      />
    </main>
  );
}
