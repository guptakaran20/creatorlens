export default function CreatorsLayout({ children }: { children: React.ReactNode }) {
  return <div className="w-full flex-1 bg-paper px-4 py-10 sm:px-6 sm:py-14"><div className="mx-auto max-w-6xl">{children}</div></div>;
}
