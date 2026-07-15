"use client";

import { useState } from "react";
import { FRAMEWORKS, ENGAGEMENT_TYPES, AA_FILE_STATUSES, AA_FILE_STATUS_LABELS } from "@/lib/constants";

export type EngagementFormData = {
  id?: string;
  clientName: string;
  yearEndDate: string;
  framework: string;
  engagementType: string;
  approxFee: string;
  clearanceDeadline: string;
  planningMonth: string;
  staffAssigned: string;
  engagementLetterIssued: boolean;
  engagementLetterDate: string;
  staffSignOff: boolean;
  planningStartDate: string;
  partnerReviewDone: boolean;
  partnerReviewDate: string;
  auditReportDate: string;
  managementLetterSent: boolean;
  managementLetterDate: string;
  aaFileStatus: string;
  billed: boolean;
  billedDate: string;
  notes: string;
};

const inputCls =
  "w-full h-9 rounded-md border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900";

export default function EngagementForm({
  initial,
  action,
  deleteAction,
}: {
  initial: EngagementFormData;
  action: (formData: FormData) => void;
  deleteAction?: (formData: FormData) => void;
}) {
  const [engagementLetterIssued, setEngagementLetterIssued] = useState(initial.engagementLetterIssued);
  const [staffSignOff, setStaffSignOff] = useState(initial.staffSignOff);
  const [partnerReviewDone, setPartnerReviewDone] = useState(initial.partnerReviewDone);
  const [managementLetterSent, setManagementLetterSent] = useState(initial.managementLetterSent);
  const [billed, setBilled] = useState(initial.billed);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <form action={action} className="space-y-6">
      <Section title="Engagement details">
        <Field label="Client name" required>
          <input name="clientName" defaultValue={initial.clientName} required className={inputCls} />
        </Field>
        <Field label="Year end date">
          <input type="date" name="yearEndDate" defaultValue={initial.yearEndDate} className={inputCls} />
        </Field>
        <Field label="Reporting framework">
          <select name="framework" defaultValue={initial.framework} className={inputCls}>
            <option value="">–</option>
            {FRAMEWORKS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </Field>
        <Field label="Type">
          <select name="engagementType" defaultValue={initial.engagementType} className={inputCls}>
            <option value="">–</option>
            {ENGAGEMENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Approximate fee ($NZD)">
          <input type="number" step="0.01" name="approxFee" defaultValue={initial.approxFee} className={inputCls} />
        </Field>
        <Field label="Deadline for audit clearance">
          <input type="date" name="clearanceDeadline" defaultValue={initial.clearanceDeadline} className={inputCls} />
        </Field>
        <Field label="Planning month">
          <input name="planningMonth" defaultValue={initial.planningMonth} className={inputCls} placeholder="e.g. July" />
        </Field>
        <Field label="Senior staff assigned">
          <input name="staffAssigned" defaultValue={initial.staffAssigned} className={inputCls} placeholder="e.g. Anna, Greg/Anna" />
        </Field>
      </Section>

      <Section title="Progress & sign-off">
        <CheckField label="Engagement letter issued" name="engagementLetterIssued" checked={engagementLetterIssued} onChange={setEngagementLetterIssued} />
        <Field label="Engagement letter date">
          <input type="date" name="engagementLetterDate" defaultValue={initial.engagementLetterDate} className={inputCls} />
        </Field>
        <CheckField label="Staff discussion & sign-off" name="staffSignOff" checked={staffSignOff} onChange={setStaffSignOff} />
        <Field label="Planning start date">
          <input type="date" name="planningStartDate" defaultValue={initial.planningStartDate} className={inputCls} />
        </Field>
        <CheckField label="Partner review completed" name="partnerReviewDone" checked={partnerReviewDone} onChange={setPartnerReviewDone} />
        <Field label="Partner review date">
          <input type="date" name="partnerReviewDate" defaultValue={initial.partnerReviewDate} className={inputCls} />
        </Field>
        <Field label="Audit report date">
          <input type="date" name="auditReportDate" defaultValue={initial.auditReportDate} className={inputCls} />
        </Field>
        <CheckField label="Management letter sent" name="managementLetterSent" checked={managementLetterSent} onChange={setManagementLetterSent} />
        <Field label="Management letter date">
          <input type="date" name="managementLetterDate" defaultValue={initial.managementLetterDate} className={inputCls} />
        </Field>
        <Field label="AA file status (ready for rolling / completion)">
          <select name="aaFileStatus" defaultValue={initial.aaFileStatus} className={inputCls}>
            {AA_FILE_STATUSES.map((s) => (
              <option key={s} value={s}>{AA_FILE_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </Field>
      </Section>

      <Section title="Billing">
        <CheckField label="Invoice sent" name="billed" checked={billed} onChange={setBilled} />
        <Field label="Invoice date">
          <input type="date" name="billedDate" defaultValue={initial.billedDate} className={inputCls} />
        </Field>
      </Section>

      <Section title="Notes">
        <div className="sm:col-span-2">
          <textarea name="notes" defaultValue={initial.notes} rows={4} className={inputCls + " h-auto py-2 resize-y"} />
        </div>
      </Section>

      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          {deleteAction && initial.id && !confirmingDelete && (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="h-9 px-4 rounded-md border border-red-300 text-red-600 text-sm font-medium hover:bg-red-50"
            >
              Delete
            </button>
          )}
          {deleteAction && initial.id && confirmingDelete && (
            <>
              <span className="text-sm text-gray-600">Delete this engagement?</span>
              <button
                type="submit"
                formAction={deleteAction}
                className="h-9 px-4 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="h-9 px-4 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </>
          )}
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            className="h-9 px-4 inline-flex items-center rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </a>
          <button type="submit" className="h-9 px-4 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800">
            Save
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-gray-200 rounded-lg bg-white p-4">
      <h2 className="text-sm font-semibold text-gray-900 mb-3">{title}</h2>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-gray-500 mb-1">
        {label}
        {required && " *"}
      </span>
      {children}
    </label>
  );
}

function CheckField({
  label,
  name,
  checked,
  onChange,
}: {
  label: string;
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 h-9">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-gray-300"
      />
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  );
}
