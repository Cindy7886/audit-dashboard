import { createEngagementAction } from "@/actions/engagement-actions";
import EngagementForm, { type EngagementFormData } from "../engagement-form";

const emptyInitial: EngagementFormData = {
  clientName: "",
  yearEndDate: "",
  framework: "",
  engagementType: "",
  approxFee: "",
  clearanceDeadline: "",
  planningMonth: "",
  staffAssigned: "",
  engagementLetterIssued: false,
  engagementLetterDate: "",
  staffSignOff: false,
  planningStartDate: "",
  partnerReviewDone: false,
  partnerReviewDate: "",
  auditReportDate: "",
  managementLetterSent: false,
  managementLetterDate: "",
  aaFileStatus: "NOT_STARTED",
  billed: false,
  billedDate: "",
  notes: "",
};

export default function NewEngagementPage() {
  return (
    <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6">
      <div className="mb-4">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to dashboard
        </a>
        <h1 className="text-lg font-semibold text-gray-900 mt-1">New engagement</h1>
      </div>
      <EngagementForm initial={emptyInitial} action={createEngagementAction} />
    </div>
  );
}
