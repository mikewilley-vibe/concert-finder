import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "@/components/AuthProvider";
import { FaceUnlockSetting } from "@/components/FaceUnlockSetting";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { Field, PasswordField } from "@/components/Field";
import { LoadingBlock } from "@/components/LoadingBlock";
import { Screen, ScreenBlock } from "@/components/Screen";
import { Body, Eyebrow, Strong, Title } from "@/components/Typography";
import { colors, fonts } from "@/constants/theme";
import { useFontScale } from "@/lib/use-font-scale";
import {
  MIN_PASSWORD_LENGTH,
  emailLooksValid,
  hasPasswordSet,
  passwordMessage,
  pendingEmail,
  recoveryMessage,
  signInMessage,
  upgradeEmailMessage,
  verifiedEmail,
} from "@/lib/account";
import {
  createAccountFromGuest,
  isAnonymousUser,
  isPermanentUser,
  requestPasswordReset,
  resetAfterAccountDeletion,
  setAccountPassword,
  signInWithEmailPassword,
  signOutToGuest,
} from "@/lib/auth";
import { ApiError, deleteAccount } from "@/lib/api";
import { websiteUrl } from "@/lib/config";
import { completeEmailDomain, EMAIL_DOMAINS } from "@/lib/email-domains";
import {
  DEFAULT_RADIUS_MILES,
  RADIUS_OPTIONS,
  hasGpsFix,
  hasHomeArea,
  homeLocationLabel,
  resolvedSource,
  showingNearLine,
} from "@/lib/home-location";
import {
  openLocationSettings,
  requestCurrentHomeLocation,
} from "@/lib/current-location";
import {
  disablePushAlerts,
  enablePushAlerts,
  formatPushAlertError,
  hasEnabledPushToken,
  openNotificationSettings,
  remotePushBlockedReason,
} from "@/lib/push-alerts";
import { getSupabaseClient } from "@/lib/supabase";
import { useHomeLocation } from "@/hooks/useHomeLocation";

export default function ProfileScreen() {
  const {
    user,
    ready,
    configured,
    error,
    transferNotice,
    authLinkNotice,
    authLinkError,
    recoveryPending,
    clearRecoveryPending,
  } = useAuth();
  const home = useHomeLocation();
  const anonymous = isAnonymousUser(user);
  const permanent = isPermanentUser(user);
  const email = verifiedEmail(user);
  const waitingEmail = pendingEmail(user);
  const complete = Boolean(email && hasPasswordSet(user) && !recoveryPending);
  const needsPassword = Boolean(
    email && (!hasPasswordSet(user) || recoveryPending),
  );

  const { isLargeText } = useFontScale();
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signInPending, setSignInPending] = useState(false);
  const [signUpEmail, setSignUpEmail] = useState("");
  const signUpEmailRef = useRef<TextInput>(null);
  const [signUpError, setSignUpError] = useState<string | null>(null);
  const [signUpPending, setSignUpPending] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordPending, setPasswordPending] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetPending, setResetPending] = useState(false);
  const [signOutPending, setSignOutPending] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);
  const [deleteConfirming, setDeleteConfirming] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [postalDraft, setPostalDraft] = useState("");
  const [radiusDraft, setRadiusDraft] = useState(DEFAULT_RADIUS_MILES);
  const [homeNotice, setHomeNotice] = useState<string | null>(null);
  const [homePending, setHomePending] = useState(false);
  const [gpsPending, setGpsPending] = useState(false);
  const [gpsDenied, setGpsDenied] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushPending, setPushPending] = useState(false);
  const [pushDenied, setPushDenied] = useState(false);
  const [pushNotice, setPushNotice] = useState<string | null>(null);
  const showEmailDomains =
    signUpEmail.trim().length > 0 && !emailLooksValid(signUpEmail.trim());
  const pushBlocked = remotePushBlockedReason();

  function chooseEmailDomain(domain: string) {
    setSignUpEmail((current) => completeEmailDomain(current, domain));
    setSignUpError(null);
    requestAnimationFrame(() => signUpEmailRef.current?.focus());
  }

  function openWebsite(path: string) {
    void Linking.openURL(websiteUrl(path));
  }

  const locationSyncKey = home.ready
    ? `${home.location.homePostalCode}|${home.location.postalCode}|${home.location.radiusMiles}`
    : null;
  const [syncedLocation, setSyncedLocation] = useState<string | null>(null);
  if (locationSyncKey && locationSyncKey !== syncedLocation) {
    setSyncedLocation(locationSyncKey);
    setPostalDraft(home.location.homePostalCode || home.location.postalCode);
    setRadiusDraft(home.location.radiusMiles);
  }

  const pushUserId = configured && permanent && user?.id ? user.id : null;
  const [pushUserSeen, setPushUserSeen] = useState<string | null>(pushUserId);
  if (pushUserId !== pushUserSeen) {
    setPushUserSeen(pushUserId);
    if (!pushUserId) {
      setPushEnabled(false);
    }
  }

  useEffect(() => {
    if (!pushUserId) {
      return;
    }
    let cancelled = false;
    void hasEnabledPushToken(getSupabaseClient(), pushUserId)
      .then((enabled) => {
        if (!cancelled) {
          setPushEnabled(enabled);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPushEnabled(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [pushUserId]);

  async function onEnablePushAlerts() {
    if (!user?.id) {
      return;
    }
    setPushPending(true);
    setPushDenied(false);
    setPushNotice(null);
    try {
      const result = await enablePushAlerts(getSupabaseClient(), user.id);
      if (!result.ok) {
        setPushDenied(result.code === "denied");
        setPushNotice(result.message);
        setPushEnabled(false);
        return;
      }
      setPushEnabled(true);
      setPushNotice("Alerts are on. New dates for follows will ping this phone.");
    } catch (error) {
      setPushNotice(
        formatPushAlertError(error, "Could not turn on push alerts. Try again."),
      );
    } finally {
      setPushPending(false);
    }
  }

  async function onDisablePushAlerts() {
    if (!user?.id) {
      return;
    }
    setPushPending(true);
    setPushDenied(false);
    setPushNotice(null);
    try {
      await disablePushAlerts(getSupabaseClient(), user.id);
      setPushEnabled(false);
      setPushNotice("Alerts are off on this account.");
    } catch (error) {
      setPushNotice(
        formatPushAlertError(
          error,
          "Could not turn off push alerts. Try again.",
        ),
      );
    } finally {
      setPushPending(false);
    }
  }

  async function onSignIn() {
    const nextEmail = signInEmail.trim().toLowerCase();
    if (!emailLooksValid(nextEmail) || !signInPassword) {
      setSignInError("Enter the email and password for your account.");
      setNotice(null);
      return;
    }

    Keyboard.dismiss();
    setSignInPending(true);
    setSignInError(null);
    setNotice(null);

    try {
      const supabase = getSupabaseClient();
      const result = await signInWithEmailPassword(
        supabase,
        nextEmail,
        signInPassword,
      );
      setSignInEmail("");
      setSignInPassword("");
      if (result.mergeFailed) {
        setNotice(
          "You are signed in, but guest data could not be moved yet. Sign out and back in to retry.",
        );
      } else if (result.merged) {
        setNotice(
          "Signed in. Your guest follows and saved shows were moved to this account.",
        );
      } else {
        setNotice("Signed in.");
      }
    } catch (authSignInError) {
      setSignInError(signInMessage(authSignInError));
    } finally {
      setSignInPending(false);
    }
  }

  async function onCreateAccount() {
    const nextEmail = signUpEmail.trim().toLowerCase();
    if (!emailLooksValid(nextEmail)) {
      setSignUpError("Enter a valid email address.");
      setNotice(null);
      return;
    }

    Keyboard.dismiss();
    setSignUpPending(true);
    setSignUpError(null);
    setNotice(null);

    try {
      const supabase = getSupabaseClient();
      await createAccountFromGuest(supabase, nextEmail);
      setSignUpEmail("");
      setNotice(
        "Verification email sent. Open it on this phone — the confirm button should open ShowSignal.",
      );
    } catch (createError) {
      setSignUpError(upgradeEmailMessage(createError));
    } finally {
      setSignUpPending(false);
    }
  }

  async function onSavePassword() {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(
        `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
      );
      setNotice(null);
      return;
    }

    Keyboard.dismiss();
    setPasswordPending(true);
    setPasswordError(null);
    setNotice(null);

    try {
      const supabase = getSupabaseClient();
      await setAccountPassword(supabase, newPassword);
      setNewPassword("");
      clearRecoveryPending();
      setNotice("Password saved.");
    } catch (updateError) {
      setPasswordError(passwordMessage(updateError));
    } finally {
      setPasswordPending(false);
    }
  }

  async function onResetPassword() {
    const nextEmail = resetEmail.trim().toLowerCase() || signInEmail.trim().toLowerCase();
    if (!emailLooksValid(nextEmail)) {
      setFormError("Enter the email for the account you want to recover.");
      setNotice(null);
      return;
    }

    setResetPending(true);
    setFormError(null);
    setNotice(null);

    try {
      const supabase = getSupabaseClient();
      await requestPasswordReset(supabase, nextEmail);
      setResetEmail("");
      setNotice(
        "If that email has an account, we sent a reset link. Open it on this phone so ShowSignal can finish the reset.",
      );
    } catch (resetError) {
      setFormError(recoveryMessage(resetError));
    } finally {
      setResetPending(false);
    }
  }

  async function onSignOut() {
    setSignOutPending(true);
    setFormError(null);
    setNotice(null);
    setDeleteNotice(null);

    try {
      const supabase = getSupabaseClient();
      await signOutToGuest(supabase);
      setNotice("Signed out. A new guest session is ready on this device.");
    } catch {
      setFormError("Could not sign out. Try again.");
    } finally {
      setSignOutPending(false);
    }
  }

  async function onSaveHomeLocation() {
    Keyboard.dismiss();
    setHomePending(true);
    setHomeNotice(null);
    setGpsDenied(false);
    const nextPostal = postalDraft.trim();
    try {
      const saved = await home.save({
        ...home.location,
        postalCode: nextPostal || home.location.postalCode,
        homePostalCode: nextPostal,
        homePlaceLabel: nextPostal ? home.location.homePlaceLabel : "",
        homeLatitude: nextPostal ? home.location.homeLatitude : null,
        homeLongitude: nextPostal ? home.location.homeLongitude : null,
        radiusMiles: radiusDraft,
        latitude: home.location.latitude,
        longitude: home.location.longitude,
        source: nextPostal ? "home" : "current",
      });
      if (!saved) {
        setHomeNotice("Use a ZIP or postal code like 20003.");
        return;
      }
      setPostalDraft(nextPostal.toUpperCase());
      setHomeNotice(
        nextPostal
          ? "Home area saved. Choose Home area below when you want shows near there."
          : "Home area cleared. Home uses your current location when it’s available.",
      );
    } catch {
      setHomeNotice("Could not save that location. Try again.");
    } finally {
      setHomePending(false);
    }
  }

  async function onUseCurrentLocation() {
    Keyboard.dismiss();
    setGpsPending(true);
    setHomeNotice(null);
    setGpsDenied(false);
    try {
      const result = await requestCurrentHomeLocation();
      if (!result.ok) {
        setGpsDenied(result.code === "denied");
        setHomeNotice(result.message);
        return;
      }
      const saved = await home.save({
        ...home.location,
        postalCode: result.location.postalCode,
        radiusMiles: radiusDraft,
        latitude: result.location.latitude,
        longitude: result.location.longitude,
        placeLabel: result.location.placeLabel,
        source: "current",
      });
      if (!saved) {
        setHomeNotice("Could not save that location. Try again.");
        return;
      }
      setHomeNotice(
        "Using your current location. Upcoming shows in Discover use this area.",
      );
    } catch {
      setHomeNotice(
        "Could not read your current location. Try again, or enter a ZIP.",
      );
    } finally {
      setGpsPending(false);
    }
  }

  function deleteAccountMessage(error: unknown) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        return "Your sign-in expired. Sign in again, then retry.";
      }
      if (error.status === 403) {
        return "Only a finished email-and-password account can be deleted.";
      }
      if (error.code === "not_configured") {
        return "The website is missing its Supabase admin key, so deletion cannot finish.";
      }
      return (
        error.message ||
        "Could not delete the account. Try signing in again, then retry."
      );
    }

    return "Could not delete the account. Try signing in again, then retry.";
  }

  async function onDeleteAccount() {
    if (!permanent) {
      setDeleteNotice("Sign in to a permanent account before deleting it.");
      return;
    }

    setDeletePending(true);
    setDeleteNotice(null);
    setFormError(null);
    setNotice(null);

    try {
      const supabase = getSupabaseClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user || userData.user.is_anonymous !== false) {
        setDeleteNotice("Sign in to a permanent account before deleting it.");
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        setDeleteNotice("Your sign-in expired. Sign in again, then retry.");
        return;
      }

      await deleteAccount(accessToken);
      try {
        await resetAfterAccountDeletion(supabase);
      } catch {
        // The remote account is already gone. A later launch can start a guest session.
      }
      setDeleteConfirming(false);
      setNotice(
        "Your account and its saved data were deleted. A new guest session is ready.",
      );
    } catch (deleteError) {
      setDeleteNotice(deleteAccountMessage(deleteError));
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <Screen>
      <ScreenBlock>
        <Eyebrow>Profile</Eyebrow>
        <Title>Account and preferences.</Title>
        <Body>
          Sign in, set a home location, and turn on alerts for new dates.
        </Body>
      </ScreenBlock>

      {!configured ? (
        <EmptyState
          title="ShowSignal isn’t connected"
          body="Try again after a restart."
        />
      ) : !ready ? (
        <LoadingBlock label="Starting a guest session…" />
      ) : (
        <View style={styles.card}>
          <Strong>Account</Strong>
          {error ? <Body>{error}</Body> : null}
          {transferNotice ? <Body>{transferNotice}</Body> : null}
          {authLinkNotice ? <Body>{authLinkNotice}</Body> : null}
          {authLinkError ? <Body>{authLinkError}</Body> : null}
          {formError ? <Body>{formError}</Body> : null}
          {notice ? <Body>{notice}</Body> : null}
          {waitingEmail ? (
            <Body>
              Verification is still pending for {waitingEmail}. Open the latest
              email on this phone so ShowSignal can finish confirming.
            </Body>
          ) : null}
          {complete && email ? (
            <>
              <Body>Signed in as {email}</Body>
              <Button
                label={signOutPending ? "Signing out…" : "Sign out"}
                variant="secondary"
                disabled={signOutPending}
                onPress={() => {
                  void onSignOut();
                }}
              />
            </>
          ) : null}
          {anonymous ? (
            <Body>
              Browsing as a guest. Follows and saves attach to this temporary
              session until you create an account or sign in.
            </Body>
          ) : null}
        </View>
      )}

      {configured && ready && permanent ? <FaceUnlockSetting /> : null}

      {configured && ready && needsPassword && email ? (
        <View style={styles.card}>
          <Strong>
            {recoveryPending ? "Set a new password" : "Create password"}
          </Strong>
          <Body>
            {recoveryPending
              ? "Choose a new password for this account."
              : "Your email is verified. Add a password so you can sign in later."}
          </Body>
          <PasswordField
            label="Password"
            value={newPassword}
            onChangeText={(value) => {
              setNewPassword(value);
              setPasswordError(null);
            }}
            autoComplete="new-password"
            textContentType="newPassword"
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!passwordPending) void onSavePassword();
            }}
          />
          {passwordError ? <Body>{passwordError}</Body> : null}
          <Button
            label={passwordPending ? "Saving…" : "Save password"}
            disabled={passwordPending}
            onPress={() => {
              void onSavePassword();
            }}
          />
        </View>
      ) : null}

      {configured && ready && anonymous ? (
        <View style={styles.card}>
          <Strong>Create account</Strong>
          <Body>
            First verify your email. Your follows and saved shows stay with
            this guest session while you finish setup.
          </Body>
          <Field
            label="Email"
            value={signUpEmail}
            inputRef={signUpEmailRef}
            onChangeText={(value) => {
              setSignUpEmail(value);
              setSignUpError(null);
            }}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            autoCapitalize="none"
            placeholder="you@email.com"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!signUpPending) void onCreateAccount();
            }}
          />
          {showEmailDomains ? (
            <View style={[styles.emailDomains, isLargeText && styles.radiusRowStacked]}>
              {EMAIL_DOMAINS.map((domain) => (
                <Button
                  key={domain}
                  label={`@${domain}`}
                  variant="action"
                  accessibilityLabel={`Complete email with ${domain}`}
                  onPress={() => chooseEmailDomain(domain)}
                />
              ))}
            </View>
          ) : null}
          {signUpError ? <Body>{signUpError}</Body> : null}
          <Button
            label={signUpPending ? "Sending…" : "Send verification email"}
            disabled={signUpPending}
            onPress={() => {
              void onCreateAccount();
            }}
          />
        </View>
      ) : null}

      {configured && ready && !complete ? (
        <View style={styles.card}>
          <Strong>I already have an account</Strong>
          <Body>
            Sign in with email and password. Guest follows and saved shows from
            this device can move with you.
          </Body>
          <Field
            label="Email"
            value={signInEmail}
            onChangeText={(value) => {
              setSignInEmail(value);
              setSignInError(null);
            }}
            keyboardType="email-address"
            autoComplete="username"
            textContentType="username"
            autoCapitalize="none"
          />
          <PasswordField
            label="Password"
            value={signInPassword}
            onChangeText={(value) => {
              setSignInPassword(value);
              setSignInError(null);
            }}
            autoComplete="current-password"
            textContentType="password"
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!signInPending) void onSignIn();
            }}
          />
          {signInError ? <Body>{signInError}</Body> : null}
          <Button
            label={signInPending ? "Signing in…" : "Sign in"}
            disabled={signInPending}
            onPress={() => {
              void onSignIn();
            }}
          />
        </View>
      ) : null}

      {configured && ready ? (
        <View style={styles.card}>
          <Strong>Forgot password</Strong>
          <Body>
            We send a reset link that opens ShowSignal when the app is
            installed. After it opens, set a new password here.
          </Body>
          <Field
            label="Account email"
            value={resetEmail}
            onChangeText={setResetEmail}
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            placeholder={signInEmail || "you@email.com"}
          />
          <Button
            label={resetPending ? "Sending…" : "Send reset email"}
            variant="secondary"
            disabled={resetPending}
            onPress={() => {
              void onResetPassword();
            }}
          />
        </View>
      ) : null}

      <View style={styles.card}>
        <Strong>Home location</Strong>
        <Body>
          Default to your current location. Save a home area so you can still
          search near home while you’re away. Radius starts at 100 miles.
        </Body>
        {home.ready ? (
          <>
            <Body>{showingNearLine(home.location)}</Body>
            <Body>{homeLocationLabel(home.location)}</Body>
          </>
        ) : null}
        <Body>Search near</Body>
        <View style={[styles.radiusRow, isLargeText && styles.radiusRowStacked]}>
          {[
            {
              source: "current" as const,
              label: "Current location",
              disabled: false,
            },
            {
              source: "home" as const,
              label: "Home area",
              disabled: !hasHomeArea(home.location) && !postalDraft.trim(),
            },
          ].map((option) => {
            const selected = resolvedSource(home.location) === option.source;
            return (
              <Pressable
                key={option.source}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: option.disabled }}
                accessibilityLabel={option.label}
                disabled={option.disabled || homePending || gpsPending}
                onPress={() => {
                  void home.save({
                    ...home.location,
                    radiusMiles: radiusDraft,
                    source: option.source,
                  });
                  setHomeNotice(null);
                }}
                style={[
                  styles.radiusChip,
                  isLargeText && styles.radiusChipStacked,
                  selected && styles.radiusChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.radiusChipLabel,
                    selected && styles.radiusChipLabelSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Field
          label="Home area ZIP / postal code"
          value={postalDraft}
          onChangeText={(value) => {
            setPostalDraft(value);
            setHomeNotice(null);
          }}
          autoComplete="postal-code"
          textContentType="postalCode"
          autoCapitalize="characters"
          placeholder="Like 23220"
          maxLength={12}
          returnKeyType="done"
          onSubmitEditing={() => {
            if (!homePending) void onSaveHomeLocation();
          }}
        />
        <Body>Search radius</Body>
        <View style={[styles.radiusRow, isLargeText && styles.radiusRowStacked]}>
          {RADIUS_OPTIONS.map((miles) => {
            const selected = radiusDraft === miles;
            return (
              <Pressable
                key={miles}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${miles} miles`}
                onPress={() => {
                  setRadiusDraft(miles);
                  setHomeNotice(null);
                }}
                style={[
                  styles.radiusChip,
                  isLargeText && styles.radiusChipStacked,
                  selected && styles.radiusChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.radiusChipLabel,
                    selected && styles.radiusChipLabelSelected,
                  ]}
                >
                  {miles} mi
                </Text>
              </Pressable>
            );
          })}
        </View>
        {home.error ? <Body>{home.error}</Body> : null}
        {homeNotice ? <Body>{homeNotice}</Body> : null}
        <Button
          label={gpsPending ? "Finding you…" : "Use current location"}
          variant="secondary"
          disabled={homePending || gpsPending}
          fullWidth
          onPress={() => {
            void onUseCurrentLocation();
          }}
        />
        {gpsDenied ? (
          <Button
            label="Open Settings"
            variant="action"
            disabled={homePending || gpsPending}
            onPress={() => {
              openLocationSettings();
            }}
          />
        ) : null}
        <Button
          label={homePending ? "Saving…" : "Save home area"}
          disabled={homePending || gpsPending}
          fullWidth
          onPress={() => {
            void onSaveHomeLocation();
          }}
        />
        {hasGpsFix(home.location) ? (
          <Body>Current location is on this device and stays saved when you switch to Home area.</Body>
        ) : null}
      </View>

      <View style={styles.card}>
        <Strong>Notification preferences</Strong>
        <Body>
          {permanent
            ? "Get a ping when a followed artist or venue gets a new date. The daily check still fills Discover either way."
            : "Save your account first. Push alerts are for permanent accounts, and they need a ShowSignal device build."}
        </Body>
        {pushBlocked ? <Body>{pushBlocked.message}</Body> : null}
        {permanent ? (
          <Button
            label={
              pushPending
                ? pushEnabled
                  ? "Turning off…"
                  : "Turning on…"
                : pushEnabled
                  ? "Turn off alerts"
                  : "Turn on alerts"
            }
            variant={pushEnabled ? "secondary" : "action"}
            disabled={pushPending || Boolean(pushBlocked)}
            fullWidth
            accessibilityLabel={
              pushEnabled
                ? "Turn off new-show push alerts"
                : "Turn on new-show push alerts"
            }
            onPress={() => {
              if (pushEnabled) {
                void onDisablePushAlerts();
              } else {
                void onEnablePushAlerts();
              }
            }}
          />
        ) : null}
        {pushDenied ? (
          <Button
            label="Open Notification Settings"
            variant="action"
            disabled={pushPending}
            onPress={() => {
              openNotificationSettings();
            }}
          />
        ) : null}
        {pushNotice ? <Body>{pushNotice}</Body> : null}
      </View>

      <View style={styles.card}>
        <Strong>Support and privacy</Strong>
        <Body>
          Policies and help live on the Concert Finder website.
        </Body>
        <Button
          label="Open the website"
          onPress={() => openWebsite("/")}
        />
        <Button
          label="Website account"
          variant="secondary"
          onPress={() => openWebsite("/account")}
        />
      </View>

      <View style={styles.card}>
        <Strong>Delete account</Strong>
        <Body>
          Permanently removes your account, follows, saved concerts, watch
          history, and draft ownership. This cannot be undone.
        </Body>
        {deleteConfirming ? (
          <>
            <Body>Are you sure? Your ShowSignal account cannot be recovered.</Body>
            <Button
              label={deletePending ? "Deleting…" : "Permanently delete account"}
              variant="danger"
              disabled={deletePending}
              accessibilityLabel="Permanently delete account"
              onPress={() => {
                void onDeleteAccount();
              }}
            />
            <Button
              label="Cancel"
              variant="secondary"
              disabled={deletePending}
              onPress={() => {
                setDeleteConfirming(false);
                setDeleteNotice(null);
              }}
            />
          </>
        ) : (
          <Button
            label="Delete account"
            variant="danger"
            disabled={!permanent}
            accessibilityLabel="Delete account"
            onPress={() => {
              setDeleteConfirming(true);
              setDeleteNotice(null);
            }}
          />
        )}
        {!permanent ? (
          <Body>Sign in to a permanent account before this can apply.</Body>
        ) : null}
        {deleteNotice ? <Body>{deleteNotice}</Body> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
  emailDomains: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  radiusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  radiusRowStacked: {
    flexDirection: "column",
  },
  radiusChip: {
    minHeight: 44,
    maxWidth: "100%",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: "center",
    alignItems: "center",
  },
  radiusChipStacked: {
    alignSelf: "stretch",
  },
  radiusChipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  radiusChipLabel: {
    color: colors.foreground,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
  },
  radiusChipLabelSelected: {
    color: colors.onAccent,
  },
});
