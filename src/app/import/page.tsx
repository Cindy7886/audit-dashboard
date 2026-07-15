import Link from "next/link";
import ImportForm from "./import-form";

export default function ImportPage() {
  return (
    <div className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-6">
      <div className="mb-4">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to dashboard
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 mt-1">Import from Excel</h1>
        <p className="text-sm text-gray-500">
          Upload an .xlsx file in the same format as the exported file. Rows are matched to existing
          engagements by client name (existing engagements are updated; new client names are added).
        </p>
      </div>
      <ImportForm />
    </div>
  );
}
