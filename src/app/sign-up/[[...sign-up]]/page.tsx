import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import DevSignInCard from "@/components/DevSignInCard";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { redirect_url } = await searchParams;
  const redirect = redirect_url || "/";
  const isDev = process.env.NODE_ENV === "development";

  const clerkSignUp = (
    <Suspense fallback={null}>
      <SignUp
        path="/sign-up"
        routing="path"
        signInUrl="/sign-in"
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
              <summary className="cursor-pointer font-medium">Clerk Sign-Up</summary>
              <div className="mt-4">{clerkSignUp}</div>
            </details>
          </>
        ) : (
          clerkSignUp
        )}
      </div>
    </main>
  );
}
