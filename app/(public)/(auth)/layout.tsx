import AuthSwitch from "@/components/public/auth/AuthSwitch";
// import { LoginBackdrop, LoginScene, SignupBackdrop, SignupScene } from "@/components/public/auth/AuthScenes";
import { ForgotBackdrop, ForgotScene, LoginBackdrop, LoginScene, SignupBackdrop, SignupScene } from "@/components/public/auth/AuthScenes";

/** Shared by /login, /signup and /forgot-password, so switching between them animates instead of reloading. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* <AuthSwitch loginBg={<LoginBackdrop />} signupBg={<SignupBackdrop />} loginScene={<LoginScene />} signupScene={<SignupScene />} /> */}
      <AuthSwitch
        loginBg={<LoginBackdrop />}
        signupBg={<SignupBackdrop />}
        forgotBg={<ForgotBackdrop />}
        loginScene={<LoginScene />}
        signupScene={<SignupScene />}
        forgotScene={<ForgotScene />}
      />
      {children}
    </>
  );
}
