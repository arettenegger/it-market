import { doc, setDoc, getDoc, getDocs, collection, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";

export interface NewsletterSubscriber {
  id: string; // Token
  email: string;
  status: "pending" | "confirmed";
  token: string;
  createdAt: string;
  confirmedAt?: string | null;
  source?: string;
}

// Step 1: Request Double Opt-In
// Legt einen "pending"-Abonnenten in Firestore an; die Firebase-Funktion
// mailOnNewsletterSignup schickt daraufhin den Bestätigungslink. Kein localStorage.
export async function requestDoubleOptIn(
  email: string,
  source: string = "Website Newsletter"
): Promise<{ success: boolean; token: string; confirmUrl: string; isAlreadyConfirmed?: boolean }> {
  const cleanEmail = email.trim().toLowerCase();

  const token = "doi_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
  const confirmUrl = `${window.location.origin}?confirm_newsletter=${token}&email=${encodeURIComponent(cleanEmail)}`;

  const subscriber: NewsletterSubscriber = {
    id: token,
    email: cleanEmail,
    status: "pending",
    token,
    createdAt: new Date().toISOString(),
    confirmedAt: null,
    source
  };

  // In Firestore speichern (löst die Bestätigungs-E-Mail aus)
  try {
    await setDoc(doc(db, "newsletter_subscribers", token), subscriber);
  } catch (err) {
    console.warn("Firestore save pending subscriber warning:", err);
    return { success: false, token, confirmUrl };
  }

  // Die Bestätigungs-E-Mail mit dem Link verschickt die Firebase-Funktion
  // mailOnNewsletterSignup, sobald der Eintrag angelegt ist.

  return { success: true, token, confirmUrl };
}

// Step 2: Confirm Double Opt-In via Token
export async function confirmDoubleOptIn(
  token: string,
  providedEmail?: string
): Promise<{ success: boolean; email: string; message: string }> {
  let subscriber: NewsletterSubscriber | null = null;

  // Aus Firestore laden
  try {
    const docRef = doc(db, "newsletter_subscribers", token);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      subscriber = docSnap.data() as NewsletterSubscriber;
    }
  } catch (err) {
    console.warn("Firestore fetch token error:", err);
  }

  // Nur bekannte Anmeldungen bestätigen (sonst könnte jeder per Link fremde Adressen eintragen)
  if (!subscriber) {
    return { success: false, email: providedEmail || "", message: "Dieser Bestätigungslink ist ungültig oder abgelaufen. Bitte melden Sie sich erneut an." };
  }
  if (subscriber.status === "confirmed") {
    return { success: true, email: subscriber.email, message: "Ihre Newsletter-Anmeldung war bereits bestätigt." };
  }

  const confirmedEmail = subscriber?.email || providedEmail || "Abonnent";
  const now = new Date().toISOString();

  const updatedSubscriber: NewsletterSubscriber = {
    id: subscriber?.id || token,
    email: confirmedEmail,
    status: "confirmed",
    token: subscriber?.token || token,
    createdAt: subscriber?.createdAt || now,
    confirmedAt: now,
    source: subscriber?.source || "Double Opt-In Link"
  };

  // In Firestore aktualisieren
  try {
    await setDoc(doc(db, "newsletter_subscribers", updatedSubscriber.id), updatedSubscriber, { merge: true });
  } catch (err) {
    console.warn("Firestore update confirmed subscriber warning:", err);
  }

  // Info an den Betrieb + Willkommens-E-Mail verschickt die Firebase-Funktion mailOnNewsletterConfirm.

  return {
    success: true,
    email: confirmedEmail,
    message: "Newsletter-Anmeldung wurde erfolgreich im Double-Opt-In-Verfahren verifiziert!"
  };
}

// Alle Abonnenten laden (für das Admin-Panel; erfordert Admin-Login)
export async function fetchAllSubscribers(): Promise<NewsletterSubscriber[]> {
  try {
    const querySnap = await getDocs(collection(db, "newsletter_subscribers"));
    const subscribers: NewsletterSubscriber[] = [];
    querySnap.forEach((docSnap) => {
      subscribers.push(docSnap.data() as NewsletterSubscriber);
    });
    return subscribers;
  } catch (err) {
    console.warn("Firestore fetch subscribers warning:", err);
    return [];
  }
}

// Admin: Abonnent löschen
export async function deleteSubscriber(idOrToken: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "newsletter_subscribers", idOrToken));
  } catch (e) {
    console.warn("Firestore delete subscriber warning:", e);
  }
}

// Admin: Abonnent manuell bestätigen
export async function manualConfirmSubscriber(idOrToken: string): Promise<void> {
  try {
    await setDoc(
      doc(db, "newsletter_subscribers", idOrToken),
      { status: "confirmed", confirmedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (e) {
    console.warn("Firestore manual confirm warning:", e);
  }
}
