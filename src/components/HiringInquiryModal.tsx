import { observer } from 'mobx-react-lite';
import { useActionState, useEffect, useRef } from 'react';
import { usePortfolioStore } from '@/stores/StoreContext';
import type { InquiryReceipt, WorkMode } from '@/types/api';

function parseWorkMode(raw: FormDataEntryValue | null): WorkMode {
  return raw === 'hybrid' || raw === 'relocation' ? raw : 'remote';
}

interface InquiryFormState {
  readonly status: 'idle' | 'success' | 'error';
  readonly message: string | null;
  readonly receipt: InquiryReceipt | null;
}

const INITIAL_STATE: InquiryFormState = {
  status: 'idle',
  message: null,
  receipt: null,
};

export const HiringInquiryModal = observer(function HiringInquiryModal() {
  const store = usePortfolioStore();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (store.inquiryModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!store.inquiryModalOpen && dialog.open) {
      dialog.close();
    }
  }, [store.inquiryModalOpen]);

  const [state, submitAction, isPending] = useActionState<InquiryFormState, FormData>(
    async (_prevState, formData) => {
      const recruiterName = String(formData.get('recruiter_name') ?? '').trim();
      const recruiterEmail = String(formData.get('recruiter_email') ?? '').trim();
      const companyName = String(formData.get('company_name') ?? '').trim();
      const roleTitle = String(formData.get('role_title') ?? '').trim();
      const workMode = parseWorkMode(formData.get('work_mode'));
      const rawComp = String(formData.get('compensation_band') ?? '').trim();
      const message = String(formData.get('message') ?? '').trim();

      if (recruiterName.length < 2 || companyName.length < 1 || roleTitle.length < 2) {
        return {
          status: 'error',
          message: 'Please provide your name, company, and role title.',
          receipt: null,
        };
      }
      if (!recruiterEmail.includes('@')) {
        return {
          status: 'error',
          message: 'Please enter a valid work email address.',
          receipt: null,
        };
      }
      if (message.length < 10) {
        return {
          status: 'error',
          message: 'Please include at least 10 characters describing the role or architecture scope.',
          receipt: null,
        };
      }

      try {
        const receipt = await store.submitHiringInquiry({
          recruiter_name: recruiterName,
          recruiter_email: recruiterEmail,
          company_name: companyName,
          role_title: roleTitle,
          work_mode: workMode,
          compensation_band: rawComp.length > 0 ? rawComp : null,
          message,
        });
        formRef.current?.reset();
        return {
          status: 'success',
          message: 'Inquiry accepted into the isolated hiring CRM pipeline.',
          receipt,
        };
      } catch (error) {
        return {
          status: 'error',
          message: error instanceof Error ? error.message : 'Unable to submit inquiry right now.',
          receipt: null,
        };
      }
    },
    INITIAL_STATE,
  );

  return (
    <dialog
      ref={dialogRef}
      onClose={store.closeInquiryModal}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          store.closeInquiryModal();
        }
      }}
      aria-labelledby="hiring-inquiry-title"
      className="m-auto w-full max-w-xl rounded-2xl border border-slate-700/90 bg-slate-950 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <p className="font-mono text-xs text-emerald-400">
              POST /api/v1/public/hiring/inquiries · tenant=hiring
            </p>
            <h2 id="hiring-inquiry-title" className="mt-1 text-xl font-bold text-white">
              Direct Staff / Principal Role Inquiry
            </h2>
          </div>
          <button
            type="button"
            onClick={store.closeInquiryModal}
            aria-label="Close inquiry modal"
            className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            Esc ✕
          </button>
        </div>

        {!store.telemetry.isOrganicReferral && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs text-emerald-300">
            Referral attribution attached: <strong>{store.telemetry.referralToken}</strong>
          </div>
        )}

        {state.status === 'success' && state.receipt && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200"
          >
            <p className="font-semibold text-emerald-300">{state.message}</p>
            <dl className="mt-2 space-y-1 font-mono text-[11px] text-slate-300">
              <div>Inquiry ID: {state.receipt.inquiry_id}</div>
              <div>Stored On: {state.receipt.stored_on}</div>
              <div>Pipeline Status: {state.receipt.status}</div>
            </dl>
          </div>
        )}

        {state.status === 'error' && state.message && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            {state.message}
          </div>
        )}

        <form ref={formRef} action={submitAction} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-medium text-slate-300">Your Name *</span>
              <input
                type="text"
                name="recruiter_name"
                required
                minLength={2}
                maxLength={120}
                placeholder="Alex Rivera"
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <span className="font-medium text-slate-300">Work Email *</span>
              <input
                type="email"
                name="recruiter_email"
                required
                placeholder="alex@company.com"
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-medium text-slate-300">Company / Team *</span>
              <input
                type="text"
                name="company_name"
                required
                minLength={1}
                maxLength={160}
                placeholder="Acme Systems"
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <span className="font-medium text-slate-300">Role Title *</span>
              <input
                type="text"
                name="role_title"
                required
                minLength={2}
                maxLength={160}
                placeholder="Principal Backend Engineer (Go / PHP)"
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="block text-xs">
            <span className="font-medium text-slate-300">Work Mode</span>
            <select
              name="work_mode" defaultValue="remote" className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"><option value="remote">Remote (Global)</option><option value="hybrid">Hybrid</option><option value="relocation">Relocation</option></select></label>

          <label className="block text-xs">
            <span className="font-medium text-slate-300">Role Scope &amp; Technical Context *</span>
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={4000}
              rows={4}
              placeholder="Share team architecture, primary languages (Go, PHP, TS), remote setup, and technical challenges..."
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={store.closeInquiryModal}
              className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 transition hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {isPending ? 'Dispatching…' : 'Send Direct Inquiry'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
});
