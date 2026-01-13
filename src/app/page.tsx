import { Header } from '@/components/landing/Header';
import { Hero } from '@/components/landing/Hero';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <Hero />
      <footer className="py-8 text-center text-slate-400 text-sm">
        © 2025 Ceiling Service MVP
      </footer>
    </main>
  );
}
