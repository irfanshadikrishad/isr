import CopyButton from '@/components/shared/CopyButton'
import LinkButton from '@/components/shared/LinkButton'
import { ExternalLink } from 'lucide-react'

const HOSTINGER_COUPON_CODE = 'SHADIK'
const HOSTINGER_AFFILIATE_URL = 'https://www.hostinger.com?REFERRALCODE=SHADIK'

export default function HostingerCoupon() {
  return (
    <div className='mt-4 flex w-full flex-wrap items-center gap-3'>
      <CopyButton
        value={HOSTINGER_COUPON_CODE}
        v2
        preserveCase
        ariaLabel={`Copy Hostinger coupon code ${HOSTINGER_COUPON_CODE}`}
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
