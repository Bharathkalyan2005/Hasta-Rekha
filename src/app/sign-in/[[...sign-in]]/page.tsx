import { SignIn } from "@clerk/nextjs";
import DemoLoginHint from "@/components/DemoLoginHint";

export default function SignInPage({
  searchParams,
}: {
  searchParams: { redirect_url?: string };
}) {
  const redirect = searchParams.redirect_url || "/";
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-sand px-4 py-16">
      <div className="w-full max-w-md">
        <DemoLoginHint />
        <SignIn
          path="/sign-in"
          routing="path"
          signUpUrl="/sign-up"
          fallbackRedirectUrl={redirect}
          forceRedirectUrl={redirect}
        />
      </div>
    </main>
  );
}
