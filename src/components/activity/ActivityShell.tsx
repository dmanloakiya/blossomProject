import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { AboutButton } from "./ActivityAbout";
import { button } from "./ui";

interface Props {
  children: React.ReactNode;
  corner?: React.ReactNode; // an extra button next to the home button
}

export default function ActivityShell({ children, corner }: Props) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-150 flex-col px-4 pt-3 pb-6 md:max-w-154 md:px-8 md:pt-6 md:pb-10">
      {/* Centred on phones; on the right on tablets and computers. */}
      <nav className="mb-4 flex justify-center gap-3 md:mb-6 md:justify-end">
        <Link href="/" className={button.nav} aria-label="Home" title="Home">
          <Icon name="home" size={21} />
        </Link>
        <AboutButton />
        {corner}
      </nav>
      {/* Auto margins centre the card and still let tall screens scroll from the top. */}
      <main className="relative my-auto w-full rounded-3xl bg-paper/96 px-4.5 py-6 text-center shadow-[0_24px_60px_rgb(76_18_40/0.18)] md:rounded-[1.75rem] md:px-10 md:py-8">
        {children}
      </main>
    </div>
  );
}
