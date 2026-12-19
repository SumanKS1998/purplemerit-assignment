"use client"

import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  Plus,
  Smartphone,
  TriangleAlert,
  UserRound,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useOnboardingStore } from "@/stores/onboarding-store"
import styles from "./auth-dialog.module.css"

const ProfilePhotoCrop = dynamic(() => import("./profile-photo-crop"), {
  ssr: false,
})

const emptyVerificationCode = ["", "", "", "", "", ""]

export function AuthDialog() {
  const router = useRouter()
  const setCreatorProfile = useOnboardingStore((state) => state.setProfile)
  const [mode, setMode] = useState<"email" | "mobile">("email")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [step, setStep] = useState<
    | "contact"
    | "verification"
    | "password"
    | "forgot-password"
    | "forgot-sent"
    | "profile"
    | "crop"
  >("contact")
  const [identifier, setIdentifier] = useState("")
  const [verificationPhone, setVerificationPhone] = useState("")
  const [resendSeconds, setResendSeconds] = useState(30)
  const [verificationCode, setVerificationCode] = useState(
    emptyVerificationCode
  )
  const [isIdentifierValid, setIsIdentifierValid] = useState(false)
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [username, setUsername] = useState("")
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(
    null
  )
  const [cropSource, setCropSource] = useState<string | null>(null)
  const [profilePhotoError, setProfilePhotoError] = useState<string | null>(
    "A profile photo is required"
  )
  const profilePhotoInput = useRef<HTMLInputElement | null>(null)
  const verificationInputs = useRef<Array<HTMLInputElement | null>>([])
  const isEmailMode = mode === "email"
  const isCropStep = step === "crop"
  const isProfileStep = step === "profile"
  const isVerificationStep = step === "verification"
  const isPasswordStep = step === "password"
  const isForgotPasswordStep = step === "forgot-password"
  const isForgotSentStep = step === "forgot-sent"
  const isVerificationCodeComplete = verificationCode.every(Boolean)
  const isPasswordValid =
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password)

  useEffect(() => {
    if (!isVerificationStep || resendSeconds === 0) return

    const timeoutId = window.setTimeout(() => {
      setResendSeconds((seconds) => seconds - 1)
    }, 1000)

    return () => window.clearTimeout(timeoutId)
  }, [isVerificationStep, resendSeconds])

  function switchMode(nextMode: "email" | "mobile") {
    setMode(nextMode)
    setIdentifier("")
    setIsIdentifierValid(false)
  }

  function sendVerificationCode() {
    const digits = identifier.replace(/\D/g, "")
    const nationalNumber = digits.length === 12 ? digits.slice(2) : digits

    setVerificationPhone(
      `+91 ${nationalNumber.slice(0, 5)} ${nationalNumber.slice(5)}`
    )
    setVerificationCode(emptyVerificationCode)
    setResendSeconds(30)
    setStep("verification")
  }

  function continueWithEmail() {
    setPassword("")
    setShowPassword(false)
    setStep("password")
  }

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <div className={styles.headerActions}>
          <DialogTrigger asChild>
            <button className={styles.signIn} type="button">
              Sign In
            </button>
          </DialogTrigger>
          <DialogTrigger asChild>
            <button className={styles.creatorLink} type="button">
              Join as a Creator
            </button>
          </DialogTrigger>
        </div>

        <DialogContent
          className={`${styles.dialogContent} ${isCropStep ? styles.cropDialogContent : isProfileStep ? styles.profileDialogContent : ""}`}
          showCloseButton={false}
        >
          {isCropStep && cropSource ? (
            <ProfilePhotoCrop
              image={cropSource}
              onCancel={() => {
                setCropSource(null)
                setStep("profile")
              }}
              onSave={(croppedPhoto) => {
                setProfilePhotoPreview(croppedPhoto)
                setProfilePhotoError(null)
                setCropSource(null)
                setStep("profile")
              }}
            />
          ) : isProfileStep ? (
            <div className={styles.profileMain}>
              <DialogHeader className={styles.profileHeader}>
                <DialogTitle className={styles.profileTitle}>
                  Complete your profile
                </DialogTitle>
                <DialogDescription className={styles.profileDescription}>
                  This is how fans will see you.
                </DialogDescription>
              </DialogHeader>

              <button
                aria-describedby={
                  profilePhotoError ? "profile-photo-error" : undefined
                }
                aria-invalid={Boolean(profilePhotoError)}
                aria-label="Add a profile photo"
                className={`${styles.avatarPlaceholder} ${profilePhotoError ? styles.avatarInvalid : ""}`}
                onClick={() => profilePhotoInput.current?.click()}
                type="button"
              >
                {profilePhotoPreview ? (
                  <span
                    className={styles.avatarImage}
                    style={{ backgroundImage: `url("${profilePhotoPreview}")` }}
                  />
                ) : (
                  <UserRound size={42} strokeWidth={1.8} aria-hidden="true" />
                )}
                <span className={styles.avatarAdd} aria-hidden="true">
                  <Plus size={14} strokeWidth={2.4} />
                </span>
              </button>
              <input
                accept="image/png,image/jpeg"
                aria-label="Profile photo"
                className={styles.profileFileInput}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0]
                  if (!file) return

                  if (file.size >= 5 * 1024 * 1024) {
                    setProfilePhotoPreview(null)
                    setProfilePhotoError(
                      "This file is too large. Please use a PNG or JPG under 5MB."
                    )
                    event.currentTarget.value = ""
                    return
                  }

                  if (file.type !== "image/png" && file.type !== "image/jpeg") {
                    setProfilePhotoPreview(null)
                    setProfilePhotoError("Please use a PNG or JPG under 5MB.")
                    event.currentTarget.value = ""
                    return
                  }

                  const reader = new FileReader()
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      setCropSource(reader.result)
                      setStep("crop")
                    }
                  }
                  reader.onerror = () => {
                    setProfilePhotoPreview(null)
                    setProfilePhotoError("This photo could not be loaded.")
                  }
                  reader.readAsDataURL(file)
                  event.currentTarget.value = ""
                }}
                ref={profilePhotoInput}
                type="file"
              />
              {profilePhotoError && (
                <p
                  className={styles.profilePhotoError}
                  id="profile-photo-error"
                  role="alert"
                >
                  <TriangleAlert
                    size={18}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>{profilePhotoError}</span>
                </p>
              )}

              <div className={styles.profileFields}>
                <div className={styles.nameFields}>
                  <div className={styles.profileField}>
                    <label htmlFor="profile-first-name">First Name</label>
                    <input
                      autoComplete="given-name"
                      className={styles.profileInput}
                      id="profile-first-name"
                      onChange={(event) =>
                        setFirstName(event.currentTarget.value)
                      }
                      placeholder="First name"
                      value={firstName}
                    />
                  </div>
                  <div className={styles.profileField}>
                    <label htmlFor="profile-last-name">Last Name</label>
                    <input
                      autoComplete="family-name"
                      className={styles.profileInput}
                      id="profile-last-name"
                      onChange={(event) =>
                        setLastName(event.currentTarget.value)
                      }
                      placeholder="Last name"
                      value={lastName}
                    />
                  </div>
                </div>

                <div className={styles.profileField}>
                  <label htmlFor="profile-username">Username</label>
                  <input
                    autoComplete="username"
                    className={styles.profileInput}
                    id="profile-username"
                    onChange={(event) => setUsername(event.currentTarget.value)}
                    placeholder="Choose a username"
                    value={username}
                  />
                </div>

                <p className={styles.usernamePreview}>
                  creators.app/{username || "username"}
                </p>
              </div>

              <button
                className={styles.profileContinue}
                disabled={
                  !profilePhotoPreview ||
                  Boolean(profilePhotoError) ||
                  !firstName.trim() ||
                  !lastName.trim() ||
                  !username.trim()
                }
                onClick={() => {
                  if (!profilePhotoPreview) return

                  setCreatorProfile({
                    firstName,
                    lastName,
                    username,
                    photo: profilePhotoPreview,
                    contact: identifier,
                  })
                  setDialogOpen(false)
                  router.push("/website-preview")
                }}
                type="button"
              >
                Continue
              </button>
            </div>
          ) : isVerificationStep ? (
            <div className={styles.verificationMain}>
              <button
                aria-label="Back to mobile number"
                className={styles.backButton}
                onClick={() => setStep("contact")}
                type="button"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <DialogHeader className={styles.verificationHeader}>
                <DialogTitle className={styles.verificationTitle}>
                  Enter verification code
                </DialogTitle>
                <DialogDescription className={styles.verificationDescription}>
                  We sent a 6-digit code to {verificationPhone}.
                </DialogDescription>
              </DialogHeader>

              <div
                aria-label="6-digit verification code"
                className={styles.verificationInputs}
                role="group"
              >
                {verificationCode.map((digit, index) => (
                  <input
                    aria-label={`Digit ${index + 1} of 6`}
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    className={styles.verificationInput}
                    inputMode="numeric"
                    key={index}
                    maxLength={1}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                        .replace(/\D/g, "")
                        .slice(-1)
                      const nextCode = [...verificationCode]
                      nextCode[index] = value
                      setVerificationCode(nextCode)

                      if (value && index < verificationCode.length - 1) {
                        verificationInputs.current[index + 1]?.focus()
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Backspace" && !digit && index > 0) {
                        verificationInputs.current[index - 1]?.focus()
                      }
                    }}
                    pattern="[0-9]*"
                    ref={(element) => {
                      verificationInputs.current[index] = element
                    }}
                    type="text"
                    value={digit}
                  />
                ))}
              </div>

              <p className={styles.resendCopy}>
                Didn&apos;t get a code?{" "}
                {resendSeconds > 0 ? (
                  <span>
                    Resend in 00:{String(resendSeconds).padStart(2, "0")}
                  </span>
                ) : (
                  <button
                    className={styles.resendButton}
                    onClick={() => setResendSeconds(30)}
                    type="button"
                  >
                    Resend
                  </button>
                )}
              </p>

              <button
                className={styles.continueButton}
                disabled={!isVerificationCodeComplete}
                onClick={() => setStep("profile")}
                type="button"
              >
                Verify
              </button>
            </div>
          ) : isPasswordStep ? (
            <div className={styles.passwordMain}>
              <button
                aria-label="Back to email address"
                className={styles.backButton}
                onClick={() => setStep("contact")}
                type="button"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <div className={styles.emailSummary}>
                <span>{identifier}</span>
                <button
                  className={styles.editEmail}
                  onClick={() => setStep("contact")}
                  type="button"
                >
                  Edit
                </button>
              </div>

              <DialogHeader className={styles.passwordHeader}>
                <DialogTitle className={styles.verificationTitle}>
                  Enter your password
                </DialogTitle>
                <DialogDescription className={styles.verificationDescription}>
                  Welcome back! Enter your password to continue.
                </DialogDescription>
              </DialogHeader>

              <div className={styles.passwordField}>
                <input
                  aria-describedby={
                    password.length > 0 && !isPasswordValid
                      ? "password-validation-error"
                      : undefined
                  }
                  aria-invalid={password.length > 0 && !isPasswordValid}
                  aria-label="Password"
                  autoComplete="current-password"
                  className={styles.passwordInput}
                  onChange={(event) => setPassword(event.currentTarget.value)}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={styles.visibilityToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff size={20} strokeWidth={1.7} aria-hidden="true" />
                  ) : (
                    <Eye size={20} strokeWidth={1.7} aria-hidden="true" />
                  )}
                </button>
              </div>
              {password.length > 0 && !isPasswordValid && (
                <p
                  className={styles.validationMessage}
                  id="password-validation-error"
                  role="alert"
                >
                  Password must be 8+ characters and include a letter, a number,
                  and a symbol.
                </p>
              )}

              <button
                className={styles.forgotPassword}
                onClick={() => setStep("forgot-sent")}
                type="button"
              >
                Forgot password?
              </button>

              <button
                className={`${styles.continueButton} ${styles.loginButton}`}
                disabled={!isPasswordValid}
                onClick={() => setStep("profile")}
                type="button"
              >
                Log In
              </button>
            </div>
          ) : isForgotSentStep ? (
            <div className={styles.recoveryMain}>
              <button
                aria-label="Back to log in"
                className={styles.backButton}
                onClick={() => setStep("password")}
                type="button"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <div className={styles.emailSummary}>
                <span>{identifier}</span>
                <button
                  className={styles.editEmail}
                  onClick={() => setStep("contact")}
                  type="button"
                >
                  Edit
                </button>
              </div>

              <DialogHeader className={styles.recoveryHeader}>
                <DialogTitle className={styles.recoveryTitle}>
                  Check your inbox
                </DialogTitle>
                <DialogDescription className={styles.recoveryDescription}>
                  We&apos;ve sent a password reset link to {identifier}.
                </DialogDescription>
              </DialogHeader>

              <button
                className={styles.recoveryButton}
                onClick={() => {
                  setPassword("")
                  setShowPassword(false)
                  setStep("password")
                }}
                type="button"
              >
                Back to Log In
              </button>

              <p className={styles.recoveryResend}>
                Didn&apos;t get it?{" "}
                <button
                  className={styles.recoveryResendButton}
                  onClick={() => setStep("forgot-password")}
                  type="button"
                >
                  Resend link
                </button>
              </p>
            </div>
          ) : isForgotPasswordStep ? (
            <div className={styles.recoveryMain}>
              <button
                aria-label="Back to inbox"
                className={styles.backButton}
                onClick={() => setStep("forgot-sent")}
                type="button"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <div className={styles.emailSummary}>
                <span>{identifier}</span>
                <button
                  className={styles.editEmail}
                  onClick={() => setStep("contact")}
                  type="button"
                >
                  Edit
                </button>
              </div>

              <DialogHeader className={styles.recoveryHeader}>
                <DialogTitle className={styles.recoveryTitle}>
                  Reset your password
                </DialogTitle>
                <DialogDescription className={styles.recoveryDescription}>
                  We&apos;ll send a reset link to the email above.
                </DialogDescription>
              </DialogHeader>

              <button
                className={styles.recoveryButton}
                onClick={() => setStep("forgot-sent")}
                type="button"
              >
                Send Reset Link
              </button>
            </div>
          ) : (
            <>
              <div className={styles.dialogMain}>
                <div className={styles.logoPlaceholder} aria-hidden="true" />

                <DialogHeader className={styles.dialogHeader}>
                  <DialogTitle className={styles.title}>
                    Welcome to Creators.app
                  </DialogTitle>
                  <DialogDescription className={styles.description}>
                    Please sign in or sign up below.
                  </DialogDescription>
                </DialogHeader>

                <div
                  className={styles.modeSwitch}
                  role="group"
                  aria-label="Sign-in method"
                >
                  <span className={`${styles.modeButton} ${styles.activeMode}`}>
                    {isEmailMode ? "Email" : "Mobile number"}
                  </span>
                  <button
                    className={styles.modeButton}
                    onClick={() => switchMode(isEmailMode ? "mobile" : "email")}
                    type="button"
                  >
                    <span className={styles.modeAction}>
                      {isEmailMode ? (
                        <Smartphone
                          className={styles.modeIcon}
                          size={16}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      ) : (
                        <Mail
                          className={styles.modeIcon}
                          size={16}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      )}
                      {isEmailMode ? "Use Mobile Number" : "Use Email"}
                    </span>
                  </button>
                </div>

                <input
                  aria-label={isEmailMode ? "Email address" : "Mobile number"}
                  aria-describedby={
                    isEmailMode && identifier.length > 0 && !isIdentifierValid
                      ? "email-validation-error"
                      : undefined
                  }
                  aria-invalid={
                    isEmailMode && identifier.length > 0 && !isIdentifierValid
                  }
                  autoComplete={isEmailMode ? "email" : "tel"}
                  className={styles.input}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    setIdentifier(value)
                    setIsIdentifierValid(
                      value.trim().length > 0 &&
                        event.currentTarget.validity.valid
                    )
                  }}
                  pattern={
                    isEmailMode
                      ? undefined
                      : "(?:\\+91[\\s-]?)?[6-9][0-9]{4}[\\s-]?[0-9]{5}"
                  }
                  placeholder={
                    isEmailMode ? "you@email.com" : "+91 00000 00000"
                  }
                  required
                  type={isEmailMode ? "email" : "tel"}
                  value={identifier}
                />
                {isEmailMode && identifier.length > 0 && !isIdentifierValid && (
                  <p
                    className={styles.validationMessage}
                    id="email-validation-error"
                    role="alert"
                  >
                    Please enter a valid email address.
                  </p>
                )}

                <button
                  className={styles.continueButton}
                  disabled={!isIdentifierValid}
                  onClick={
                    isEmailMode ? continueWithEmail : sendVerificationCode
                  }
                  type="button"
                >
                  {isEmailMode ? "Continue with Email" : "Send Code"}
                </button>
              </div>

              {isEmailMode && (
                <div className={styles.socialSection}>
                  <button className={styles.socialButton} type="button">
                    <Image
                      src="/icons/google.png"
                      alt=""
                      aria-hidden="true"
                      width={20}
                      height={20}
                    />
                    <span>Sign in with Google</span>
                  </button>
                  <button className={styles.socialButton} type="button">
                    <Image
                      src="/icons/apple.png"
                      alt=""
                      aria-hidden="true"
                      width={20}
                      height={20}
                    />
                    <span>Sign in with Apple</span>
                  </button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
