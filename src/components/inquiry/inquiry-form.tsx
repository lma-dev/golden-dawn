"use client";

import { useRef, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LazyMotion, domMax, useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { FormProvider, useFieldArray, useForm, useFormContext, useWatch, type FieldPath } from "react-hook-form";
import { Check, Plus } from "lucide-react";
import { Stepper, StepperDescription, StepperIndicator, StepperItem, StepperSeparator, StepperTitle } from "@/components/reui/stepper";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { inquiry } from "@/lib/content";
import { inquirySchema, type Inquiry, type Stay } from "@/lib/inquiry";
import { countNights, displayDate, formatJpy, formatUsd, japanToday } from "@/lib/pricing";
import { Estimate, EstimateAmount, estimateStays } from "./estimate";

const { labels, headings, steps, copy, options } = inquiry;
const emptyStay = (): Stay => ({ guests: 2, checkIn: "", checkOut: "", golf: [], rentalRequired: false, rentals: [] });
const defaults = (): Inquiry => ({
  stays: [emptyStay()], contact: { name: "", email: "", phone: "", country: "", requests: "" }, website: "",
});

function Field({ name, label, type = "text", min, max, autoComplete, hint, rows, children }: {
  name: FieldPath<Inquiry>;
  label: string;
  type?: string;
  min?: string | number;
  max?: string | number;
  autoComplete?: string;
  hint?: string;
  rows?: number;
  children?: ReactNode;
}) {
  const { register, getFieldState, formState } = useFormContext<Inquiry>();
  const error = getFieldState(name, formState).error?.message;
  const id = name.replaceAll(".", "-");
  const props = {
    ...register(name, type === "number" ? { valueAsNumber: true } : undefined),
    id,
    "aria-invalid": !!error,
    "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
    autoComplete,
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children ? <select {...props}>{children}</select> :
        type === "textarea" ? <textarea {...props} maxLength={2000} rows={rows} /> :
          <input {...props} type={type} min={min} max={max} />}
      {hint && <p id={`${id}-hint`} className="stay-note">{hint}</p>}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

function StayFields({ stay, index }: { stay: Stay; index: number }) {
  const { setValue, getFieldState, formState } = useFormContext<Inquiry>();
  const nights = countNights(stay.checkIn, stay.checkOut);
  const scheduleName = `stays.${index}.golf` as const;
  const [editing, setEditing] = useState(stay.golf.length > 0);
  const showEditor = editing || getFieldState(scheduleName, formState).invalid;
  const shortDate = (value: string) => displayDate(value).slice(0, -5);
  const checkIn = stay.checkIn || undefined;
  const checkout = stay.checkOut || undefined;

  function addGolf() {
    setValue(scheduleName, [...stay.golf, { date: checkout ?? checkIn ?? "", golfers: stay.guests || 1, rounds: 1 }]);
  }

  return (
    <div className="inquiry-fieldset">
      <div className="fields fields-three">
        <Field name={`stays.${index}.guests`} label={labels.guests} type="number" min={1} />
        <Field name={`stays.${index}.checkIn`} label={labels.checkIn} type="date" min={japanToday()} />
        <Field name={`stays.${index}.checkOut`} label={labels.checkOut} type="date" min={checkIn} />
      </div>
      <p className="stay-note">{labels.nights}: <strong>{nights || "—"}</strong> · {copy.calculated}</p>
      <Field name={`stays.${index}.guestNames`} label={labels.guestNamesOptional} type="textarea" rows={2} hint={copy.guestNamesHint} />
      <p>{labels.schedule}</p>
      <div className="schedule-preview">
        <span>{stay.golf.length ? `${stay.golf.length} ${stay.golf.length === 1 ? copy.date : copy.dates}` :
          nights === 1 && checkout ? `${shortDate(checkout)} · ${copy.golfSummary}` : copy.golfDefault}</span>
        <button type="button" className="inline-action" aria-expanded={showEditor} aria-controls={`golf-editor-${index}`} onClick={() => setEditing(!editing)}>{labels.customizeGolf}</button>
      </div>
      <div id={`golf-editor-${index}`} hidden={!showEditor}>
        <p className="stay-note">{copy.golfExtra}</p>
        <div className="schedule-rows">
          {stay.golf.map((_, row) => (
            <div key={row} className="golf-row">
              <div className="fields fields-three">
                <Field name={`${scheduleName}.${row}.date`} label={labels.golfDate} type="date" min={checkIn} max={checkout} />
                <Field name={`${scheduleName}.${row}.golfers`} label={labels.golfers} type="number" min={1} max={stay.guests} />
                <Field name={`${scheduleName}.${row}.rounds`} label={labels.rounds} type="number" min={1} />
              </div>
              <button type="button" className="inline-action" onClick={() => setValue(scheduleName, stay.golf.filter((_, item) => item !== row))}>{labels.remove}</button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5">
          <button type="button" className="inline-action" onClick={addGolf}>{labels.addGolf}</button>
          {stay.golf.length > 0 && <button type="button" className="inline-action" onClick={() => setValue(scheduleName, [])}>{labels.defaultGolf}</button>}
        </div>
      </div>
    </div>
  );
}

function RentalFields({ stay, index, multi }: { stay: Stay; index: number; multi: boolean }) {
  const { register, setValue, getFieldState, formState } = useFormContext<Inquiry>();
  const required = `stays.${index}.rentalRequired` as const;
  const sets = `stays.${index}.rentals` as const;
  const requiredProps = register(required);
  const error = getFieldState(sets, formState).error?.message;
  const newSet = { type: "men", shaft: "regular", hand: "right" } as const;

  return (
    <div className="inquiry-fieldset" role="group" aria-label={`${labels.stay} ${index + 1}`}>
      {multi && <p className="fieldset-heading">{labels.stay} {index + 1}</p>}
      <label className="checkbox">
        <input type="checkbox" {...requiredProps} aria-describedby={error ? `rental-error-${index}` : undefined} onChange={(event) => {
          void requiredProps.onChange(event);
          setValue(sets, event.target.checked ? [newSet] : []);
        }} />
        {labels.rental}
      </label>
      {stay.rentalRequired && (
        <>
          <div className="rental-rows">
            {stay.rentals.map((_, row) => (
              <div key={row}>
                <div className="fieldset-heading"><p>{labels.set} {row + 1}</p>
                  {stay.rentals.length > 1 &&
                    <button type="button" className="inline-action" onClick={() => setValue(sets, stay.rentals.filter((_, item) => item !== row))}>{labels.remove}</button>}
                </div>
                <div className="fields fields-three">
                  {(["type", "shaft", "hand"] as const).map((property) => (
                    <Field key={property} name={`${sets}.${row}.${property}`} label={labels[property]}>
                      {Object.entries(options[property]).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </Field>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {stay.rentals.length < stay.guests &&
            <button type="button" className="inline-action" onClick={() => setValue(sets, [...stay.rentals, newSet])}>{labels.addSet}</button>}
        </>
      )}
      {error && <p className="field-error" id={`rental-error-${index}`}>{error}</p>}
    </div>
  );
}

function Review({ stays, contact }: { stays: Stay[]; contact: Inquiry["contact"] }) {
  return (
    <>
      <p className="stay-note">{copy.review}</p>
      <dl className="review-list">
        {stays.map((stay, index) => (
          <div key={index}>
            <dt>{labels.stay} {index + 1}</dt>
            <dd>{displayDate(stay.checkIn)} – {displayDate(stay.checkOut)} · {stay.guests} {labels.guests.toLowerCase()}</dd>
            {stay.guestNames && <>
              <dt>{labels.guestNames}</dt>
              <dd className="whitespace-pre-line break-words">{stay.guestNames}</dd>
            </>}
            <dt>{labels.schedule}</dt>
            {stay.golf.length ? stay.golf.map((round) => (
              <dd key={round.date}>{displayDate(round.date)} · {labels.golfers}: {round.golfers} · {labels.rounds}: {round.rounds}</dd>
            )) : <dd>{copy.golfDefault}</dd>}
            <dt>{headings[1]}</dt>
            {stay.rentalRequired ? stay.rentals.map((gear, row) => (
              <dd key={row}>{labels.set} {row + 1} · {options.type[gear.type]} · {options.shaft[gear.shaft]} · {options.hand[gear.hand]}</dd>
            )) : <dd>{copy.noRental}</dd>}
          </div>
        ))}
        <div><dt>{headings[2]}</dt><dd>{contact.name} · {contact.country}</dd><dd>{contact.email} · {contact.phone}</dd>{contact.requests && <dd>{contact.requests}</dd>}</div>
      </dl>
    </>
  );
}

function stayFields(index: number): FieldPath<Inquiry>[] {
  return [`stays.${index}.guests`, `stays.${index}.checkIn`, `stays.${index}.checkOut`, `stays.${index}.guestNames`, `stays.${index}.golf`];
}

function StaySummary({ stay }: { stay: Stay }) {
  const subtotal = estimateStays([stay]);
  const dateLabel = (value: string) => Number.isFinite(Date.parse(`${value}T00:00:00Z`)) ? displayDate(value) : "—";
  const guests = Number.isSafeInteger(stay.guests) && stay.guests > 0 ? stay.guests : "—";

  return (
    <dl className="stay-card-summary">
      <div><dt>{labels.guests}</dt><dd>{guests}</dd></div>
      <div><dt>{labels.checkIn}</dt><dd>{dateLabel(stay.checkIn)}</dd></div>
      <div><dt>{labels.checkOut}</dt><dd>{dateLabel(stay.checkOut)}</dd></div>
      <div><dt>{labels.nights}</dt><dd>{countNights(stay.checkIn, stay.checkOut) || "—"}</dd></div>
      <div className="stay-card-subtotal">
        <dt>{labels.staySubtotal}</dt>
        <dd>{subtotal.usd ? <><strong>{formatUsd(subtotal.usd)}</strong><span>{formatJpy(subtotal.jpy)}</span></> : "—"}</dd>
      </div>
    </dl>
  );
}

type Step = 0 | 1 | 2 | 3;

export function InquiryForm() {
  const form = useForm<Inquiry>({ resolver: zodResolver(inquirySchema), defaultValues: defaults(), shouldUnregister: false });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "stays" });
  const stays = useWatch({ control: form.control, name: "stays" });
  const [step, setStep] = useState<Step>(0);
  const [openStay, setOpenStay] = useState<number | null>(0);
  const [submitError, setSubmitError] = useState("");
  const [reference, setReference] = useState("");
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const submissionId = useRef("");
  const inFlight = useRef(false);
  const validatingStays = useRef(false);
  const reducedMotion = useReducedMotion();
  const value = estimateStays(stays);
  const openStayId = openStay === null ? undefined : fields[openStay]?.id;

  function focusHeading() {
    requestAnimationFrame(() => stepHeading.current?.focus());
  }

  function goTo(next: Step) {
    setSubmitError("");
    setStep(next);
    focusHeading();
  }

  function focusStay(index: number, target: "trigger" | "first" | "error") {
    requestAnimationFrame(() => {
      const card = document.getElementById(`stay-card-${index}`);
      const control = target === "trigger" ? null : card?.querySelector<HTMLElement>(
        target === "error" ? '[aria-invalid="true"]' : "input",
      );
      (control ?? card?.querySelector<HTMLElement>('[data-slot="accordion-trigger"]'))?.focus();
    });
  }

  function openInvalidStay(index: number) {
    setOpenStay(index);
    focusStay(index, "error");
  }

  function findInvalidStay() {
    return fields.findIndex((_, index) => stayFields(index).some((name) => form.getFieldState(name).invalid));
  }

  async function checkStays(action: () => Promise<void>) {
    if (validatingStays.current) return;
    validatingStays.current = true;
    try {
      await action();
    } finally {
      validatingStays.current = false;
    }
  }

  async function completeStay(index: number, add = false) {
    await checkStays(async () => {
      if (!(await form.trigger(stayFields(index)))) {
        openInvalidStay(index);
        return;
      }
      if (add) {
        const next = fields.length;
        append(emptyStay(), { shouldFocus: false });
        setOpenStay(next);
        focusStay(next, "first");
      } else {
        setOpenStay(null);
        focusStay(index, "trigger");
      }
    });
  }

  function removeStay(index: number) {
    if (fields.length < 2 || validatingStays.current) return;
    const nearest = Math.min(index, fields.length - 2);
    setOpenStay((current) => current === index ? nearest :
      current !== null && current > index ? current - 1 : current);
    remove(index);
    focusStay(nearest, "trigger");
  }

  async function continueForm() {
    if (step === 0) {
      await checkStays(async () => {
        await form.trigger("stays");
        const invalid = findInvalidStay();
        if (invalid >= 0) {
          openInvalidStay(invalid);
          return;
        }
        const error = form.getFieldState("stays").error;
        if (!error?.message && !error?.root?.message) goTo(1);
      });
      return;
    }
    const names: FieldPath<Inquiry>[] = step === 1 ?
      stays.flatMap((_, index): FieldPath<Inquiry>[] => [`stays.${index}.rentalRequired`, `stays.${index}.rentals`]) : ["contact"];
    if (await form.trigger(names, { shouldFocus: true })) goTo((step + 1) as Step);
  }

  async function send(data: Inquiry) {
    if (inFlight.current) return;
    inFlight.current = true;
    setSubmitError("");
    try {
      submissionId.current ||= crypto.randomUUID();
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, reference: submissionId.current }),
      });
      if (!response.ok) {
        if (response.status === 409) {
          submissionId.current = "";
          setSubmitError(copy.referenceConflict);
        } else {
          setSubmitError(response.status === 429 ? copy.tooMany : copy.sendError);
        }
        return;
      }
      const result = await response.json();
      if (result.reference !== submissionId.current) throw new Error();
      setReference(result.reference);
      form.reset(defaults());
      focusHeading();
    } catch {
      setSubmitError(copy.sendError);
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <LazyMotion features={domMax} strict>
      {reference ? (
        <div className="mt-8">
          <h3 ref={stepHeading} tabIndex={-1}>{copy.successTitle}</h3>
          <p className="mt-4">{copy.success}</p>
          <p className="mt-2 break-all">{labels.reference}: <strong>{reference}</strong></p>
          <button className="inline-action mt-4" onClick={() => {
            setReference("");
            submissionId.current = "";
            setOpenStay(0);
            goTo(0);
          }}>{copy.next}</button>
        </div>
      ) : (
        <>
          <Stepper
            value={step + 1}
            role="list"
            aria-label={inquiry.progressLabel}
            aria-orientation={undefined}
            className="inquiry-stepper"
            indicators={{ completed: <Check size={16} aria-hidden="true" /> }}
          >
            {steps.map(({ title, description }, index) => (
              <StepperItem key={title} step={index + 1} role="listitem" aria-current={index === step ? "step" : undefined}>
                <StepperIndicator>{index + 1}</StepperIndicator>
                {index < steps.length - 1 && <StepperSeparator />}
                <StepperTitle>{title}</StepperTitle>
                <StepperDescription>{description}</StepperDescription>
              </StepperItem>
            ))}
          </Stepper>
          <div className="inquiry-layout">
            <FormProvider {...form}>
              <form className="inquiry-form" noValidate onSubmit={(event) => {
                event.preventDefault();
                if (step < 3) void continueForm();
                else void form.handleSubmit(send, (errors) => {
                  const rentalError = Array.isArray(errors.stays) && errors.stays.some(
                    (stay) => stay?.rentalRequired || stay?.rentals,
                  );
                  const invalidStay = findInvalidStay();
                  goTo(invalidStay >= 0 ? 0 : rentalError ? 1 : errors.stays ? 0 : 2);
                  if (invalidStay >= 0) openInvalidStay(invalidStay);
                  setSubmitError(copy.errorSummary);
                })(event);
              }}>
                <div className="trap-field" aria-hidden="true"><label htmlFor="website">{labels.honeypot}</label><input id="website" tabIndex={-1} autoComplete="off" {...form.register("website")} /></div>
                <motion.div key={step} initial={reducedMotion ? false : { opacity: 0.88, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: "easeOut" }}>
                  <h3 ref={stepHeading} tabIndex={-1}>{headings[step]}</h3>
                  {step === 0 && <>
                    <Accordion
                      className="stay-cards"
                      keepMounted
                      value={openStayId ? [openStayId] : []}
                      onValueChange={([id]) => {
                        const next = fields.findIndex((field) => field.id === id);
                        setOpenStay(next >= 0 ? next : null);
                      }}
                    >
                      {fields.map((field, index) => {
                        const stay = stays[index] ?? field;
                        const open = index === openStay;
                        const title = `${labels.stay} ${index + 1}`;
                        const invalid = stayFields(index).some((name) => form.getFieldState(name, form.formState).invalid);
                        return (
                          <AccordionItem
                            key={field.id}
                            id={`stay-card-${index}`}
                            value={field.id}
                            role="group"
                            aria-label={title}
                            className="stay-card"
                            render={<motion.div layout={reducedMotion ? false : "position"} />}
                          >
                            <div className="stay-card-header">
                              <AccordionTrigger className="stay-card-toggle">
                                <span className="stay-card-title">{title}</span>
                                {invalid && <span className="stay-card-error">{labels.needsAttention}</span>}
                                {!open && <span className="stay-card-edit">{labels.editStay}</span>}
                              </AccordionTrigger>
                              {fields.length > 1 && (
                                <button type="button" className="inline-action stay-card-remove" aria-label={`${labels.remove} ${title}`}
                                  onClick={() => removeStay(index)}>{labels.remove}</button>
                              )}
                            </div>
                            {!open && <StaySummary stay={stay} />}
                            <AccordionContent className="stay-card-content h-auto" panelClassName="stay-card-panel" inert={!open}>
                              <motion.div
                                className="stay-card-body"
                                initial={false}
                                animate={reducedMotion ? { opacity: 1, y: 0 } : { opacity: open ? 1 : 0.75, y: open ? 0 : -4 }}
                                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                              >
                                <StayFields stay={stay} index={index} />
                                <Button type="button" className="form-button form-back stay-card-done"
                                  onClick={() => void completeStay(index)}>{labels.doneStay}</Button>
                              </motion.div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                    <button type="button" className="inline-action add-stay" onClick={() => void completeStay(openStay ?? fields.length - 1, true)}>
                      <Plus size={16} aria-hidden="true" />{labels.addStay}
                    </button>
                    {(form.formState.errors.stays?.message || form.formState.errors.stays?.root?.message) &&
                      <p className="field-error" role="alert">{form.formState.errors.stays.message ?? form.formState.errors.stays.root?.message}</p>}
                  </>}
                  {step === 1 && <>
                    <p className="stay-note">{copy.rentalExtra}</p>
                    {fields.map((field, index) => <RentalFields key={field.id} stay={stays[index] ?? field} index={index} multi={fields.length > 1} />)}
                  </>}
                  {step === 2 && (
                    <div className="fields">
                      <div className="fields fields-two">
                        <Field name="contact.name" label={labels.name} autoComplete="name" />
                        <Field name="contact.email" label={labels.email} type="email" autoComplete="email" />
                        <Field name="contact.phone" label={labels.phone} type="tel" autoComplete="tel" />
                        <Field name="contact.country" label={labels.country} autoComplete="country-name" />
                      </div>
                      <Field name="contact.requests" label={labels.requests} type="textarea" hint={copy.requestsHint} />
                    </div>
                  )}
                  {step === 3 && <Review stays={stays} contact={form.getValues("contact")} />}
                </motion.div>
                {submitError && <p className="field-error" role="alert">{submitError}</p>}
                <div className="form-actions">
                  {step > 0 && <Button type="button" className="form-button form-back" disabled={form.formState.isSubmitting} onClick={() => goTo((step - 1) as Step)}>{labels.back}</Button>}
                  <Button type="submit" className="form-button" disabled={form.formState.isSubmitting}>{step < 3 ? labels.continue : form.formState.isSubmitting ? labels.sending : labels.submit}</Button>
                </div>
              </form>
            </FormProvider>
            <Estimate stays={stays} />
          </div>
          <a href="#estimate" className="mobile-estimate"><span>{labels.estimate}</span>{value.usd > 0 && <EstimateAmount usd={value.usd} jpy={value.jpy} />}</a>
        </>
      )}
    </LazyMotion>
  );
}
