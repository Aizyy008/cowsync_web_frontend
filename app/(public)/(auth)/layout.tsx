import AuthSwitch from "@/components/public/auth/AuthSwitch";
import { LoginBackdrop, LoginScene, SignupBackdrop, SignupScene } from "@/components/public/auth/AuthScenes";

/** Shared by /login and /signup, so switching between them animates instead of reloading. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthSwitch loginBg={<LoginBackdrop />} signupBg={<SignupBackdrop />} loginScene={<LoginScene />} signupScene={<SignupScene />} />
      {children}
    </>
  );
}
