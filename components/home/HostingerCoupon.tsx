import CopyButton from '@/components/shared/CopyButton'
import LinkButton from '@/components/shared/LinkButton'
import {
  HOSTINGER_AFFILIATE_URL,
  HOSTINGER_COUPON_CODE,
} from '@/utils/constants'
import { ExternalLink } from 'lucide-react'

export default function HostingerCoupon() {
  return (
    <div className='mt-4 flex w-full flex-wrap items-center gap-3'>
      <CopyButton
        value={HOSTINGER_COUPON_CODE}
        varient='secondary'
        preserveCase
        ariaLabel={`Copy Hostinger coupon code ${HOSTINGER_COUPON_CODE}`}
        iconPosition='right'
      />
      <LinkButton
        title='Claim 20% off'
        icon={ExternalLink}
        iconPosition='right'
        v2
        link={HOSTINGER_AFFILIATE_URL}
      />
    </div>
  )
}
