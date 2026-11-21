import { SignIn } from "@clerk/nextjs";

export default function SignInPage({
  searchParams,
}: {
  searchParams: { redirect_url?: string };
}) {
  const redirect = searchParams.redirect_url || "/";
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-ivory px-4 py-16">
      <SignIn
        path="/sign-in"
        routing="path"
        signUpUrl="/sign-up"
        fallbackRedirectUrl={redirect}
        forceRedirectUrl={redirect}
      />
    </main>
  );
}
