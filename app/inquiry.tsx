"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { content, slugs } from "./content";
import { Arrow } from "./art";
import { submit, type InquiryState } from "./actions";

const initialState: InquiryState = { status: "" };

export default function Inquiry({
  fr,
  booking,
}: {
  fr: boolean;
  booking: boolean;
}) {
  const { url, t, start, book, services } = content(fr);
  const [state, send, pending] = useActionState(submit, initialState);
  const [invalid, set] = useState(false);
  const [minTime, setMinTime] = useState<string | undefined>(undefined);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const values = state.values;
  useEffect(() => {
    if (booking)
      setMinTime(new Date(Date.now() + 3600000).toISOString().slice(0, 16));
  }, [booking]);
  useEffect(() => {
    if (state.status && state.status !== "saved") errorRef.current?.focus();
  }, [state]);
  if (state.status === "saved")
    return (
      <div role="status" aria-live="polite" className="panel">
        <h2>{t("Thank you!", "Merci !")}</h2>
        <p>
          {booking
            ? t(
                "Your call request is saved. Please wait for our email confirmation before adding it to your calendar.",
                "Demande enregistrée. Attendez notre confirmation par e-mail avant de réserver ce créneau dans votre agenda.",
              )
            : t(
                "Your brief is in our inbox. We’ll review it and reply by email.",
                "Votre demande a été enregistrée. Nous vous répondrons par e-mail.",
              )}
        </p>
        <Link className="btn lime" href={url()}>
          {t("Back home", "Accueil")} <Arrow />
        </Link>
      </div>
    );
  return (
    <>
      <p>
        {booking
          ? t(
              "Request a 30-minute introduction. We’ll confirm the time by email.",
              "Demandez un échange de 30 minutes. Nous confirmerons l’heure par e-mail.",
            )
          : t(
              "Tell us about your product for a custom quote.",
              "Présentez votre produit pour un devis personnalisé.",
            )}{" "}
        <Link className="formlink" href={url(booking ? "contact" : "book")}>
          {booking ? start : book} <span aria-hidden="true">↗</span>
        </Link>
      </p>
      <form
        className="panel"
        action={send}
        onSubmit={(e) => {
          if (
            !booking &&
            !e.currentTarget.querySelector(":checked[type=checkbox]")
          ) {
            e.preventDefault();
            set(true);
            e.currentTarget
              .querySelector<HTMLInputElement>("[type=checkbox]")
              ?.focus();
          }
        }}
      >
        <input type="hidden" name="type" value={booking ? "call" : "project"} />
        <div className="form-extra" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              defaultValue=""
            />
          </label>
        </div>
        {(
          [
            [t("Name", "Nom"), "name", "text"],
            ["Email", "email", "email"],
            [t("Company", "Entreprise"), "organization", "text"],
            [t("Phone (optional)", "Téléphone (facultatif)"), "tel", "tel"],
          ] as const
        ).map(([label, name, type]) => (
          <label key={name}>
            {label}
            <input
              type={type}
              name={name}
              autoComplete={name}
              spellCheck={type === "email" ? false : undefined}
              maxLength={160}
              required={type !== "tel"}
              pattern={type === "text" ? ".*\\S.*" : undefined}
              defaultValue={values?.[name] ?? ""}
            />
          </label>
        ))}
        {booking ? (
          <label className="full">
            {t(
              "Preferred date and time (UTC)",
              "Date et heure souhaitées (UTC)",
            )}
            <input
              type="datetime-local"
              name="time"
              required
              min={minTime}
              defaultValue={values?.time ?? ""}
            />
          </label>
        ) : (
          <>
            <fieldset className="full">
              <legend>{t("Services needed", "Services souhaités")}</legend>
              {services.map(([name], i) => (
                <label key={name}>
                  <input
                    type="checkbox"
                    value={slugs[i]}
                    name="service"
                    defaultChecked={
                      values?.services.includes(slugs[i]) ?? false
                    }
                    onChange={() => set(false)}
                  />
                  {name}
                </label>
              ))}
              {invalid && (
                <p role="alert">
                  {t(
                    "Choose at least one service.",
                    "Sélectionnez au moins un service.",
                  )}
                </p>
              )}
            </fieldset>
            <label>
              {t("Estimated budget", "Budget estimé")}
              <input
                name="budget"
                required
                maxLength={160}
                defaultValue={values?.budget ?? ""}
                placeholder={t(
                  "e.g. $15,000 USD or TBD…",
                  "ex. 15 000 € ou à définir…",
                )}
              />
            </label>
            <label>
              {t("Timeline", "Délais")}
              <input
                name="timeline"
                required
                maxLength={160}
                defaultValue={values?.timeline ?? ""}
                placeholder={t(
                  "e.g. Q3 2026 or flexible…",
                  "ex. T3 2026 ou flexible…",
                )}
              />
            </label>
          </>
        )}
        <label className="full">
          {t("Tell us about your project", "Parlez-nous de votre projet")}
          <textarea
            rows={5}
            maxLength={4000}
            required
            name="message"
            defaultValue={values?.message ?? ""}
          />
        </label>
        <div className="full">
          <Link
            className="formlink"
            href={url("privacy")}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("Privacy Policy", "Confidentialité")}
          </Link>
        </div>
        {state.status && (
          <p ref={errorRef} tabIndex={-1} className="full" role="alert">
            {state.status === "invalid"
              ? t(
                  "Please check the fields and use a future time for calls.",
                  "Vérifiez les champs et choisissez une date future pour les appels.",
                )
              : state.status === "rate_limited"
                ? t(
                    "Too many submissions. Please wait a few minutes before trying again.",
                    "Trop de demandes envoyées. Veuillez patienter quelques minutes avant de réessayer.",
                  )
                : t(
                    "Could not save your inquiry. Please retry.",
                    "Erreur lors de l’enregistrement. Réessayez.",
                  )}
          </p>
        )}
        <div className="full">
          <button className="btn lime" disabled={pending}>
            {pending
              ? t("Sending…", "Envoi…")
              : booking
                ? t("Request Call", "Demander un appel")
                : t("Send Brief", "Envoyer")}{" "}
            <Arrow />
          </button>
        </div>
      </form>
    </>
  );
}
