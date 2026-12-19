import {
  GoogleAuthProvider,
  signInAnonymously,
  signInWithPopup,
  linkWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as signOutFirebase,
  EmailAuthProvider,
  linkWithCredential,
  signInWithCredential,
} from "firebase/auth";
import type { User, UserCredential, AuthCredential } from "firebase/auth";
import { auth } from "./firebase";
import { upsertUserProfile } from "./firestore";
import { mergeGuestBalance } from "@/api/payments";

async function maybeMergeGuestCoins(anonymousUid: string): Promise<void> {
  try {
    await mergeGuestBalance(anonymousUid);
  } catch (e) {
    console.warn("[auth] mergeGuestBalance failed:", e);
  }
}

export const signInAnon = (): Promise<UserCredential> => {
  return signInAnonymously(auth);
};

export const signInWithGoogle = async (): Promise<UserCredential> => {
  const provider = new GoogleAuthProvider();
  const current = auth.currentUser;

  if (current?.isAnonymous) {
    const anonUid = current.uid;
    try {
      const result = await linkWithPopup(current, provider);
      const u = result.user;
      await upsertUserProfile({
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        photoURL: u.photoURL,
      });
      return result;
    } catch (err: unknown) {
      const fe = err as { code?: string; credential?: AuthCredential | null };
      if (fe.code === "auth/credential-already-in-use" && fe.credential) {
        const result = await signInWithCredential(auth, fe.credential);
        await maybeMergeGuestCoins(anonUid);
        const u = result.user;
        await upsertUserProfile({
          uid: u.uid,
          email: u.email,
          displayName: u.displayName,
          photoURL: u.photoURL,
        });
        return result;
      }
      throw err;
    }
  }

  const result = await signInWithPopup(auth, provider);
  const u = result.user;
  await upsertUserProfile({
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    photoURL: u.photoURL,
  });
  return result;
};

export const registerWithEmail = async (
  email: string,
  password: string,
  displayName?: string
): Promise<UserCredential> => {
  const current = auth.currentUser;

  if (current?.isAnonymous) {
    const credential = EmailAuthProvider.credential(email, password);
    const cred = await linkWithCredential(current, credential);
    if (displayName) {
      await updateProfile(cred.user, { displayName });
    }
    await upsertUserProfile({
      uid: cred.user.uid,
      email: cred.user.email,
      displayName: cred.user.displayName,
      photoURL: cred.user.photoURL,
    });
    return cred;
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(cred.user, { displayName });
  }
  await upsertUserProfile({
    uid: cred.user.uid,
    email: cred.user.email,
    displayName: cred.user.displayName,
    photoURL: cred.user.photoURL,
  });
  return cred;
};

export const loginWithEmail = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  const current = auth.currentUser;
  const credential = EmailAuthProvider.credential(email, password);

  if (current?.isAnonymous) {
    const anonUid = current.uid;
    try {
      const cred = await linkWithCredential(current, credential);
      const u = cred.user;
      await upsertUserProfile({
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        photoURL: u.photoURL,
      });
      return cred;
    } catch (err: unknown) {
      const fe = err as { code?: string; credential?: AuthCredential | null };
      if (fe.code === "auth/credential-already-in-use" && fe.credential) {
        const result = await signInWithCredential(auth, fe.credential);
        await maybeMergeGuestCoins(anonUid);
        const u = result.user;
        await upsertUserProfile({
          uid: u.uid,
          email: u.email,
          displayName: u.displayName,
          photoURL: u.photoURL,
        });
        return result;
      }
      if (fe.code === "auth/email-already-in-use") {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await maybeMergeGuestCoins(anonUid);
        const u = result.user;
        await upsertUserProfile({
          uid: u.uid,
          email: u.email,
          displayName: u.displayName,
          photoURL: u.photoURL,
        });
        return result;
      }
      throw err;
    }
  }

  const cred = await signInWithEmailAndPassword(auth, email, password);
  const u = cred.user;
  await upsertUserProfile({
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    photoURL: u.photoURL,
  });
  return cred;
};

export const signOut = (): Promise<void> => {
  return signOutFirebase(auth);
};

export const getUser = (): User | null => {
  return auth.currentUser;
};
