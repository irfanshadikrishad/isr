import { toast } from 'sonner'

export const toaster_success = (msg: string) => toast.success(msg)

export const toaster_failed = (msg: string) => toast.error(msg)

export const toaster_warning = (msg: string) => toast.warning(msg)

export const toaster_info = (msg: string) => toast.info(msg)

export const toaster_promise = <T>(
  promise: Promise<T>,
  loading_msg: string,
  success_msg: string,
  error_msg: string
) =>
  toast.promise(promise, {
    loading: loading_msg,
    success: success_msg,
    error: (error) => (error instanceof Error ? error.message : error_msg),
    className: 'toast-promise',
  })
