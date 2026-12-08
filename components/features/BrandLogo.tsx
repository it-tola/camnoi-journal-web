import Image from 'next/image';
import Link from 'next/link';
import BRAND_LOGO from '@/public/images/camnoi.png';

const BrandLogo = () => {
  return (
    <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
      <Image src={BRAND_LOGO} alt="CAMNOI logo" className="size-12 rounded-full" priority />
      <div className="leading-5">
        <span className="block text-[18px] font-semibold text-brand">CAMNOI</span>
        <span className="block text-xs text-muted">Journal Platform</span>
      </div>
    </Link>
  );
};

export default BrandLogo;
