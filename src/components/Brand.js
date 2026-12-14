import Link from 'next/link';
import Image from 'next/image';
import logo from '@/assets/skillforalllogo.png';

export default function Brand({ className = '' }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 ${className}`} aria-label="Skill for All Challenge home">
      <Image src={logo} alt="" priority style={{ height: 30, width: 'auto' }} />
      <span className="whitespace-nowrap leading-tight">
        <span className="block text-[16px] font-extrabold tracking-[-0.4px] text-light-text">Skillforall</span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">Impact Challenge</span>
      </span>
    </Link>
  );
}
