"use client";

import { useActionState } from "react";
import { importEngagementsAction, ImportState } from "@/actions/engagement-actions";

const initialState: ImportState = {};

export default function ImportForm() {
  const [state, formAction, pending] = useActionState(importEngagementsAction, initialState);

  return (
    <div className="space-y-4">
      <form action={formAction} className="bg-white border border-gray-200 rounded-lg p-6 space-y-4 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Excel file (.xlsx)</label>
          <input
            name="file"
            type="file"
            accept=".xlsx"
            required
            className="w-full text-sm file:mr-3 file:h-9 file:px-3 file:rounded-md file:border file:border-gray-300 file:bg-white file:text-sm file:font-medium hover:file:bg-gray-50"
          />
        </div>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="h-10 px-4 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
        >
          {pending ? "Importing…" : "Import"}
        </button>
      </form>

      {(state.createdCount !== undefined || state.updatedCount !== undefined) && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-sm">
          <p className="font-medium text-gray-900 mb-2">Import complete</p>
          <ul className="space-y-1 text-gray-600">
            <li>{state.createdCount ?? 0} new engagement{state.createdCount === 1 ? "" : "s"} created</li>
            <li>{state.updatedCount ?? 0} existing engagement{state.updatedCount === 1 ? "" : "s"} updated</li>
            <li>{state.unchangedCount ?? 0} unchanged</li>
          </ul>
          {!!state.createdNames?.length && (
            <p className="mt-2 text-xs text-gray-500">Created: {state.createdNames.join(", ")}</p>
          )}
          {!!state.updatedNames?.length && (
            <p className="mt-2 text-xs text-gray-500">Updated: {state.updatedNames.join(", ")}</p>
          )}
          <a href="/" className="inline-block mt-3 text-sm text-gray-900 underline underline-offset-2">
            View dashboard
          </a>
        </div>
      )}
    </div>
  );
}
