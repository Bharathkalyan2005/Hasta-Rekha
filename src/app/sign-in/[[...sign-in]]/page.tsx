import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import DevSignInCard from "@/components/DevSignInCard";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { redirect_url } = await searchParams;
  const redirect = redirect_url || "/";
  const isDev = process.env.NODE_ENV === "development";

  const clerkSignIn = (
    <Suspense fallback={null}>
      <SignIn
        path="/sign-in"
        routing="path"
        signUpUrl="/sign-up"
        fallbackRedirectUrl={redirect}
        forceRedirectUrl={redirect}
      />
    </Suspense>
  );

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-md space-y-4">
        {isDev ? (
          <>
            <DevSignInCard redirectUrl={redirect} />
            <details className="rounded-xl border border-line/60 bg-card/60 p-3 text-xs text-mocha-deep/65">
              <summary className="cursor-pointer font-medium">Clerk Sign-In</summary>
              <div className="mt-4">{clerkSignIn}</div>
            </details>
          </>
        ) : (
          clerkSignIn
        )}
      </div>
    </main>
  );
}
